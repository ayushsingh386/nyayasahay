import * as pdfjsLib from 'pdfjs-dist';
import Tesseract from 'tesseract.js';

// Set up PDF.js worker - use the same version as the installed package
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

export interface OCRProgress {
  stage: 'loading' | 'rendering' | 'ocr' | 'complete';
  progress: number;
  currentPage?: number;
  totalPages?: number;
}

/**
 * Extract text from a PDF using direct text extraction.
 * Returns the extracted text or null if the PDF is image-based.
 */
async function extractTextDirectly(pdfDoc: pdfjsLib.PDFDocumentProxy): Promise<string | null> {
  const numPages = pdfDoc.numPages;
  const textParts: string[] = [];
  
  for (let i = 1; i <= numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map((item: any) => item.str)
      .join(' ')
      .trim();
    textParts.push(pageText);
  }
  
  const fullText = textParts.join('\n\n').trim();
  
  // If we got meaningful text (more than 100 chars), return it
  if (fullText.length > 100) {
    return fullText;
  }
  
  return null;
}

/**
 * Render a PDF page to a canvas and return as image data URL
 */
async function renderPageToImage(page: pdfjsLib.PDFPageProxy, scale: number = 2): Promise<string> {
  const viewport = page.getViewport({ scale });
  
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d')!;
  
  canvas.height = viewport.height;
  canvas.width = viewport.width;
  
  await page.render({
    canvasContext: context,
    viewport: viewport,
  }).promise;
  
  return canvas.toDataURL('image/png');
}

/**
 * Extract text from a PDF using OCR (Tesseract.js)
 */
export async function extractTextWithOCR(
  file: File,
  onProgress?: (progress: OCRProgress) => void
): Promise<string> {
  try {
    onProgress?.({ stage: 'loading', progress: 0 });
    
    // Load PDF
    const arrayBuffer = await file.arrayBuffer();
    
    let pdfDoc: pdfjsLib.PDFDocumentProxy;
    try {
      pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    } catch (pdfError: any) {
      console.error('PDF.js loading error:', pdfError);
      // If worker fails, try with worker disabled
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '';
        pdfDoc = await pdfjsLib.getDocument({ 
          data: arrayBuffer,
          useWorkerFetch: false,
          isEvalSupported: false,
          useSystemFonts: true,
        }).promise;
      } catch (fallbackError: any) {
        console.error('PDF.js fallback also failed:', fallbackError);
        throw new Error(`Could not load PDF: ${fallbackError?.message || 'Unknown error'}. Please ensure the file is a valid PDF.`);
      }
    }
    
    const numPages = pdfDoc.numPages;
    
    onProgress?.({ stage: 'loading', progress: 50 });
    
    // First, try direct text extraction
    const directText = await extractTextDirectly(pdfDoc);
    if (directText) {
      onProgress?.({ stage: 'complete', progress: 100 });
      return directText;
    }
    
    // If direct extraction failed, use OCR
    onProgress?.({ stage: 'rendering', progress: 0, currentPage: 0, totalPages: numPages });
    
    // Create Tesseract worker
    const worker = await Tesseract.createWorker('eng+hin', 1, {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          // Update progress during OCR
        }
      },
    });
    
    const textParts: string[] = [];
    const maxPages = Math.min(numPages, 20); // Limit to 20 pages for performance
    
    for (let i = 1; i <= maxPages; i++) {
      // Render page to image
      onProgress?.({ 
        stage: 'rendering', 
        progress: ((i - 1) / maxPages) * 30, 
        currentPage: i, 
        totalPages: maxPages 
      });
      
      const page = await pdfDoc.getPage(i);
      const imageDataUrl = await renderPageToImage(page, 2);
      
      // OCR the image
      onProgress?.({ 
        stage: 'ocr', 
        progress: 30 + ((i - 1) / maxPages) * 70, 
        currentPage: i, 
        totalPages: maxPages 
      });
      
      const { data } = await worker.recognize(imageDataUrl);
      
      if (data.text.trim()) {
        textParts.push(`--- Page ${i} ---\n${data.text.trim()}`);
      }
    }
    
    await worker.terminate();
    
    onProgress?.({ stage: 'complete', progress: 100 });
    
    const fullText = textParts.join('\n\n');
    
    if (fullText.length < 50) {
      return `[OCR completed but limited text found in ${file.name}]\n\nThe document may contain:\n- Handwritten content that's difficult to read\n- Low quality scans\n- Non-standard fonts\n\nExtracted content:\n${fullText || 'No readable text found.'}`;
    }
    
    return fullText;
  } catch (error: any) {
    console.error('PDF extraction error:', error);
    throw new Error(error?.message || 'Failed to extract text from PDF. Please try a different file.');
  }
}

/**
 * Check if a PDF requires OCR (is image-based)
 */
export async function requiresOCR(file: File): Promise<boolean> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const directText = await extractTextDirectly(pdfDoc);
    return directText === null;
  } catch {
    return true;
  }
}
