import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  FileText, 
  ChevronRight, 
  Download, 
  Copy, 
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  Home,
  ShoppingCart,
  Gavel,
  Scale
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DraftTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: React.ElementType;
  fields: { name: string; label: string; placeholder: string; type?: string }[];
}

const templates: DraftTemplate[] = [
  {
    id: "legal-notice",
    title: "Legal Notice",
    description: "Send a formal legal notice to demand action or warn of legal proceedings",
    category: "General",
    icon: Gavel,
    fields: [
      { name: "recipientName", label: "Recipient Name", placeholder: "Full name of the recipient" },
      { name: "recipientAddress", label: "Recipient Address", placeholder: "Complete address" },
      { name: "subject", label: "Subject Matter", placeholder: "Brief subject of the notice" },
      { name: "grievance", label: "Grievance Details", placeholder: "Describe the issue in detail", type: "textarea" },
      { name: "demand", label: "Your Demand", placeholder: "What action do you want taken?", type: "textarea" },
    ],
  },
  {
    id: "tenant-notice",
    title: "Tenant Deposit Notice",
    description: "Demand return of security deposit from landlord",
    category: "Property",
    icon: Home,
    fields: [
      { name: "landlordName", label: "Landlord Name", placeholder: "Full name of landlord" },
      { name: "landlordAddress", label: "Landlord Address", placeholder: "Complete address" },
      { name: "propertyAddress", label: "Property Address", placeholder: "Address of rented property" },
      { name: "depositAmount", label: "Deposit Amount", placeholder: "₹ Amount paid" },
      { name: "vacatingDate", label: "Vacating Date", placeholder: "Date you vacated" },
    ],
  },
  {
    id: "consumer-complaint",
    title: "Consumer Complaint",
    description: "File a complaint against a business for defective goods or services",
    category: "Consumer",
    icon: ShoppingCart,
    fields: [
      { name: "companyName", label: "Company Name", placeholder: "Name of the business" },
      { name: "productService", label: "Product/Service", placeholder: "What did you purchase?" },
      { name: "purchaseDate", label: "Purchase Date", placeholder: "Date of purchase" },
      { name: "issueDescription", label: "Issue Description", placeholder: "Describe the problem", type: "textarea" },
      { name: "reliefSought", label: "Relief Sought", placeholder: "Refund, replacement, compensation?", type: "textarea" },
    ],
  },
  {
    id: "rti-application",
    title: "RTI Application",
    description: "File a Right to Information request with government authorities",
    category: "Government",
    icon: Building2,
    fields: [
      { name: "authority", label: "Public Authority", placeholder: "Name of the department" },
      { name: "address", label: "Authority Address", placeholder: "Address of the PIO" },
      { name: "information", label: "Information Sought", placeholder: "What information do you need?", type: "textarea" },
      { name: "period", label: "Time Period", placeholder: "Relevant time period for information" },
    ],
  },
  {
    id: "employment-notice",
    title: "Employment Dispute Notice",
    description: "Notice for employment-related issues like wrongful termination",
    category: "Employment",
    icon: Users,
    fields: [
      { name: "employerName", label: "Employer Name", placeholder: "Company/Employer name" },
      { name: "employerAddress", label: "Employer Address", placeholder: "Company address" },
      { name: "designation", label: "Your Designation", placeholder: "Your job title" },
      { name: "joiningDate", label: "Date of Joining", placeholder: "When you joined" },
      { name: "grievance", label: "Grievance Details", placeholder: "Describe your complaint", type: "textarea" },
    ],
  },
];

const categories = ["All", "General", "Property", "Consumer", "Government", "Employment"];

export default function Drafts() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTemplate, setSelectedTemplate] = useState<DraftTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTemplates = templates.filter(
    (t) => selectedCategory === "All" || t.category === selectedCategory
  );

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const draft = `LEGAL NOTICE

To,
${formData.recipientName || "[Recipient Name]"}
${formData.recipientAddress || formData.landlordAddress || formData.employerAddress || "[Address]"}

Date: ${new Date().toLocaleDateString("en-IN")}

Subject: ${formData.subject || selectedTemplate?.title || "Legal Notice"}

Dear Sir/Madam,

Under instructions from my client, I hereby serve upon you the following legal notice:

${formData.grievance || formData.issueDescription || "[Your grievance details will appear here]"}

In light of the above, my client demands:

${formData.demand || formData.reliefSought || "[Your demands will appear here]"}

You are hereby called upon to comply with the above demands within 15 days of receipt of this notice, failing which my client will be constrained to initiate appropriate legal proceedings against you, at your risk and cost, for which you shall be solely responsible.

Please treat this notice as final opportunity to settle the matter amicably.

Yours faithfully,

[Your Name]
[Your Address]
[Your Contact]

NOTE: This is legal information only — not legal advice. Please consult a qualified advocate before sending any legal notice.`;
      
      setGeneratedDraft(draft);
      setIsGenerating(false);
    }, 2000);
  };

  const handleReset = () => {
    setSelectedTemplate(null);
    setFormData({});
    setGeneratedDraft(null);
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="gold" className="mb-4">
            <FileText className="h-3 w-3 mr-1" />
            Draft Generator
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Generate Legal Drafts
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Create professional legal documents from templates. 
            Fill in your details and download ready-to-use drafts.
          </p>
        </div>

        {!selectedTemplate ? (
          <>
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2 justify-center mb-8">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "hero" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Template Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => {
                const Icon = template.icon;
                return (
                  <Card
                    key={template.id}
                    variant="interactive"
                    className="cursor-pointer"
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="h-12 w-12 rounded-lg bg-gold/10 flex items-center justify-center">
                          <Icon className="h-6 w-6 text-gold" />
                        </div>
                        <Badge variant="navy">{template.category}</Badge>
                      </div>
                      <CardTitle className="mt-4">{template.title}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" className="p-0 h-auto text-gold hover:text-gold-dark hover:bg-transparent">
                        Use Template <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        ) : generatedDraft ? (
          /* Generated Draft View */
          <div className="max-w-3xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={handleReset}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Templates
            </Button>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <Badge variant="success" className="mb-2">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Draft Generated
                    </Badge>
                    <CardTitle>{selectedTemplate.title}</CardTitle>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="hero" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-cream-dark rounded-lg p-6 font-mono text-sm whitespace-pre-wrap border border-border">
                  {generatedDraft}
                </div>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-amber-800 mb-1">Important Disclaimer</p>
                    <p className="text-amber-700">
                      This is a template-generated draft for informational purposes only. 
                      Please have it reviewed by a qualified advocate before use. 
                      Ensure all details are accurate and legally appropriate for your situation.
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Scale className="h-4 w-4 text-gold" />
                    Recommended Next Steps
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Review all details carefully before sending
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Consult with a lawyer for case-specific modifications
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Send via registered post or email with delivery confirmation
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Keep a copy for your records
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Form View */
          <div className="max-w-2xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={handleReset}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Templates
            </Button>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-gold/10 flex items-center justify-center">
                    <selectedTemplate.icon className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <CardTitle>{selectedTemplate.title}</CardTitle>
                    <CardDescription>{selectedTemplate.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedTemplate.fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium mb-2">
                      {field.label}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        className="w-full min-h-[100px] rounded-lg border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold transition-all"
                        placeholder={field.placeholder}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                      />
                    ) : (
                      <Input
                        placeholder={field.placeholder}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                      />
                    )}
                  </div>
                ))}

                <div className="pt-4">
                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Generating Draft...
                      </>
                    ) : (
                      <>
                        <FileText className="h-5 w-5" />
                        Generate Draft
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
