import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, MessageSquare, FileText, BookOpen, LogIn, LogOut, User, Briefcase, Users, Newspaper, ScanSearch, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useLanguage } from "@/hooks/useLanguage";
import { NotificationCenter } from "@/components/NotificationCenter";
import { useNavigationMode } from "./Layout";
import { Scale as ScaleLogo } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { t } = useLanguage();
  const { setMode } = useNavigationMode();

  const navItems = [
    { path: "/chat", label: t('nav.chat'), icon: MessageSquare },
    { path: "/upload", label: "Analyzer", icon: ScanSearch },
    { path: "/cases", label: t('nav.cases'), icon: Briefcase },
    { path: "/find-lawyer", label: t('nav.findLawyer'), icon: Users },
    { path: "/drafts", label: t('nav.drafts'), icon: FileText },
    { path: "/explore", label: t('nav.explore'), icon: BookOpen },
    { path: "/news", label: t('nav.news'), icon: Newspaper },
  ];

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 md:h-16 items-center justify-between px-3 md:px-4">
        {/* Switch to Sidebar Button */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="hidden lg:flex h-9 w-9"
              onClick={() => setMode("sidebar")}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Switch to sidebar navigation</TooltipContent>
        </Tooltip>

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group shrink-0 transition-transform duration-300 hover:scale-105">
          <div className="flex h-8 w-8 md:h-10 md:w-10 items-center justify-center rounded-lg bg-gradient-hero transition-all duration-300 group-hover:shadow-gold">
            <ScaleLogo className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div>
            <span className="font-display text-base sm:text-lg md:text-xl font-bold text-foreground">
              Nyaya<span className="text-gold">Sahay</span>
            </span>
            <p className="text-[8px] sm:text-[9px] md:text-[10px] text-muted-foreground -mt-1">Indian Legal AI</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <Button
                  variant="ghost"
                  size="sm"
                  className={cn(
                    "gap-1.5 font-medium text-sm px-2.5 group relative overflow-hidden transition-all duration-300",
                    isActive && "bg-muted text-foreground",
                    !isActive && "hover:bg-gold/10"
                  )}
                >
                  <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out group-hover:max-w-[100px] group-hover:ml-1">
                    {item.label}
                  </span>
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gold transform scale-x-0 transition-transform duration-300 group-hover:scale-x-100" />
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* Right Section - Notifications, Auth, Language & CTA */}
        <div className="flex items-center gap-2">
          {/* Notification Center */}
          <NotificationCenter />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Language Switcher */}
          <LanguageSwitcher />

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <div className="h-7 w-7 rounded-full bg-gold/20 flex items-center justify-center">
                      <User className="h-4 w-4 text-gold" />
                    </div>
                    <span className="hidden xl:inline max-w-[120px] truncate text-sm">
                      {user.email}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/cases" className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      {t('nav.cases')}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/auth">
                <Button variant="ghost" size="sm" className="gap-2">
                  <LogIn className="h-4 w-4" />
                  <span className="hidden xl:inline">Sign In</span>
                </Button>
              </Link>
            )}
          </div>

          {/* CTA Button - Desktop */}
          <Link to="/chat" className="hidden md:block">
            <Button variant="hero" size="sm">
              {t('hero.cta')}
            </Button>
          </Link>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-background animate-fade-in">
          <nav className="container py-3 px-3 flex flex-col gap-1">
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
                    size="sm"
                    className={cn(
                      "w-full justify-start gap-3 h-10",
                      isActive && "bg-muted"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
            
            <div className="pt-2 border-t border-border mt-2 space-y-2">
              {user ? (
                <>
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                    <User className="h-4 w-4" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start gap-3 text-destructive"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <LogIn className="h-4 w-4" />
                    Sign In / Sign Up
                  </Button>
                </Link>
              )}
              <Link to="/chat" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="hero" size="sm" className="w-full">
                  {t('hero.cta')}
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
