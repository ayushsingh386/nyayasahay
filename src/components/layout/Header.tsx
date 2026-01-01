import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Scale, Menu, X, MessageSquare, Upload, FileText, BookOpen, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/chat", label: "Legal Chat", icon: MessageSquare },
  { path: "/upload", label: "Upload", icon: Upload },
  { path: "/drafts", label: "Drafts", icon: FileText },
  { path: "/explore", label: "Law Explorer", icon: BookOpen },
  { path: "/history", label: "History", icon: History },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-hero">
            <Scale className="h-5 w-5 text-gold" />
          </div>
          <div className="hidden sm:block">
            <span className="font-display text-xl font-bold text-foreground">
              Nyaya<span className="text-gold">Sahay</span>
            </span>
            <p className="text-[10px] text-muted-foreground -mt-1">Indian Legal AI Assistant</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "gap-2 font-medium",
                    isActive && "bg-muted text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* CTA Button */}
        <div className="hidden md:flex items-center gap-3">
          <Link to="/chat">
            <Button variant="hero" size="sm">
              Ask Legal Question
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background animate-fade-in">
          <nav className="container py-4 flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-3",
                      isActive && "bg-muted"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            <div className="pt-2 border-t border-border mt-2">
              <Link to="/chat" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="hero" className="w-full">
                  Ask Legal Question
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
