import { Link } from "react-router-dom";
import { Scale, Shield, AlertTriangle } from "lucide-react";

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
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-hero">
                <Scale className="h-5 w-5 text-gold" />
              </div>
              <span className="font-display text-xl font-bold">
                Nyaya<span className="text-gold">Sahay</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md">
              AI-powered legal assistance for everyday Indians. Get answers grounded in 
              Indian statutes and judgments, generate legal drafts, and understand your rights.
            </p>
            <div className="flex items-center gap-2 mt-4 text-sm text-muted-foreground">
              <Shield className="h-4 w-4 text-gold" />
              <span>Your data is encrypted and secure</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Features</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/chat" className="text-muted-foreground hover:text-foreground transition-colors">
                  Legal Chat
                </Link>
              </li>
              <li>
                <Link to="/upload" className="text-muted-foreground hover:text-foreground transition-colors">
                  Document Analysis
                </Link>
              </li>
              <li>
                <Link to="/drafts" className="text-muted-foreground hover:text-foreground transition-colors">
                  Draft Generator
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-muted-foreground hover:text-foreground transition-colors">
                  Law Explorer
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-display font-semibold mb-4">Legal Resources</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Constitution of India
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Indian Penal Code
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Consumer Protection Act
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  Right to Information
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <p>© 2024 NyayaSahay. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
