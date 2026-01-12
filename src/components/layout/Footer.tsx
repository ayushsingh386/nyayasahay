import { Link } from "react-router-dom";
import { Scale, Shield, AlertTriangle, ExternalLink } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-cream-dark">
      {/* Disclaimer Banner */}
      <div className="bg-primary/5 border-b border-border">
        <div className="container py-4">
          <div className="flex items-start gap-3 text-sm">
            <AlertTriangle className="h-5 w-5 text-gold shrink-0 mt-0.5" />
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">Legal Disclaimer:</span>{" "}
              NyayaSahay provides legal information only — not legal advice. For specific legal matters, 
              please consult with a qualified advocate. Always verify information with official sources.
            </p>
          </div>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4 group">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-hero transition-all duration-300 group-hover:shadow-gold">
                <Scale className="h-5 w-5 text-gold transition-transform duration-300 group-hover:rotate-12" />
              </div>
              <span className="font-display text-xl font-bold">
                Nyaya<span className="text-gold">Sahay</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              AI-powered legal assistance for everyday Indians. Get answers grounded in 
              Indian statutes and judgments, generate legal drafts, and understand your rights.
            </p>
            <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground group cursor-default">
              <Shield className="h-4 w-4 text-gold transition-transform duration-300 group-hover:scale-110" />
              <span className="transition-colors duration-300 group-hover:text-foreground">Your data is encrypted and secure</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Features</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/chat" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Legal Chat
                </Link>
              </li>
              <li>
                <Link to="/upload" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Document Analysis
                </Link>
              </li>
              <li>
                <Link to="/drafts" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Draft Generator
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Law Explorer
                </Link>
              </li>
              <li>
                <Link to="/find-lawyer" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Find a Lawyer
                </Link>
              </li>
              <li>
                <Link to="/news" className="text-muted-foreground hover:text-gold transition-colors link-underline">
                  Legal News
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Resources */}
          <div>
            <h4 className="font-display font-semibold mb-4">Legal Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a 
                  href="https://legislative.gov.in/constitution-of-india" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  Constitution of India
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://www.indiacode.nic.in/handle/123456789/2263" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  Bharatiya Nyaya Sanhita
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://consumerhelpline.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  Consumer Helpline
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://rtionline.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  RTI Online Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://main.sci.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  Supreme Court of India
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a 
                  href="https://nalsa.gov.in/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
                >
                  Free Legal Aid (NALSA)
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2026 NyayaSahay. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="hover:text-gold transition-colors link-underline">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gold transition-colors link-underline">Terms of Service</Link>
            <Link to="/contact" className="hover:text-gold transition-colors link-underline">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
