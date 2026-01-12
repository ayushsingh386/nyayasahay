import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/useLanguage";
import { 
  Scale, 
  MessageSquare, 
  Upload, 
  FileText, 
  BookOpen, 
  Shield, 
  ArrowRight, 
  CheckCircle2,
  Sparkles,
  Clock,
  Users,
  Gavel,
  Briefcase,
  Newspaper,
  Mic,
  ScanSearch
} from "lucide-react";

export default function Index() {
  const { t } = useLanguage();

  const features = [
    {
      icon: MessageSquare,
      title: "Legal Chat",
      description: "Ask questions about Indian law and get grounded answers with citations from statutes and judgments.",
      href: "/chat",
      badge: "AI-Powered",
    },
    {
      icon: Briefcase,
      title: "Case Tracking",
      description: "Register and track your legal cases in real-time with status updates and timeline.",
      href: "/cases",
      badge: "Live Tracking",
    },
    {
      icon: Users,
      title: "Find Lawyer",
      description: "Connect with experienced legal professionals based on expertise, location, and ratings.",
      href: "/find-lawyer",
      badge: "Recommendation",
    },
    {
      icon: FileText,
      title: "Draft Generator",
      description: "Generate formatted legal drafts including complaints, notices, and RTI applications.",
      href: "/drafts",
      badge: "Templates",
    },
    {
      icon: BookOpen,
      title: "Law Explorer",
      description: "Browse and search through Indian statutes, acts, and landmark judgments.",
      href: "/explore",
      badge: "Research",
    },
    {
      icon: Newspaper,
      title: "Legal News",
      description: "Stay updated with the latest legal news, court judgments, and policy changes.",
      href: "/news",
      badge: "Updates",
    },
  ];

  const stats = [
    { label: "Acts & Statutes", value: "200+", icon: Gavel },
    { label: "Court Judgments", value: "10,000+", icon: Scale },
    { label: "Questions Answered", value: "50,000+", icon: MessageSquare },
    { label: "Users Helped", value: "25,000+", icon: Users },
  ];

  const useCases = [
    "Tenant-landlord disputes",
    "Consumer protection claims",
    "RTI applications",
    "Employment issues",
    "Property documentation",
    "Criminal law queries",
  ];

  const quickActions = [
    { icon: MessageSquare, label: "Ask Legal Question", href: "/chat", color: "bg-gold/20 text-gold" },
    { icon: ScanSearch, label: "Document Analyzer", href: "/upload", color: "bg-rose-500/20 text-rose-600" },
    { icon: Briefcase, label: "Track My Case", href: "/cases", color: "bg-purple-500/20 text-purple-600" },
    { icon: Users, label: "Find a Lawyer", href: "/find-lawyer", color: "bg-emerald-500/20 text-emerald-600" },
  ];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-hero py-16 md:py-24 lg:py-32 overflow-hidden">
        {/* Decorative elements with parallax */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-64 h-64 md:w-96 md:h-96 bg-gold/10 rounded-full blur-3xl animate-float" />
          <div className="absolute -bottom-32 -left-32 w-64 h-64 md:w-96 md:h-96 bg-gold/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-3xl animate-pulse-gold" />
        </div>

        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center px-2">
            <Badge variant="gold" className="mb-4 md:mb-6 animate-fade-in hover-scale cursor-default">
              <Sparkles className="h-3 w-3 mr-1 animate-bounce-subtle" />
              AI-Powered Legal Assistance
            </Badge>
            
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4 md:mb-6 animate-fade-in stagger-1 opacity-0">
              {t('hero.title')}
              <span className="text-gold block mt-2 animate-fade-in stagger-2 opacity-0">{t('hero.titleHighlight')}</span>
            </h1>
            
            <p className="text-base md:text-lg lg:text-xl text-primary-foreground/80 mb-6 md:mb-8 animate-fade-in stagger-3 opacity-0 max-w-2xl mx-auto">
              {t('hero.subtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center animate-fade-in stagger-4 opacity-0">
              <Link to="/chat">
                <Button variant="hero" size="lg" className="w-full sm:w-auto btn-shine group">
                  <MessageSquare className="h-5 w-5 transition-transform group-hover:rotate-12" />
                  {t('hero.cta')}
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground group transition-all duration-300 hover:border-gold">
                  <BookOpen className="h-5 w-5 transition-transform group-hover:scale-110" />
                  {t('hero.exploreLaws')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-subtle hidden md:block">
          <div className="w-6 h-10 border-2 border-primary-foreground/30 rounded-full flex items-start justify-center p-2">
            <div className="w-1.5 h-3 bg-gold rounded-full animate-slide-up" />
          </div>
        </div>
      </section>

      {/* Quick Actions Section */}
      <section className="py-8 md:py-12 bg-cream-dark border-b border-border">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Link key={action.label} to={action.href}>
                  <Card 
                    variant="interactive" 
                    className="h-full animate-fade-in opacity-0 card-hover group"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CardContent className="p-4 flex flex-col items-center text-center gap-3">
                      <div className={`h-12 w-12 rounded-xl ${action.color} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                        <Icon className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                      </div>
                      <span className="font-medium text-sm transition-colors duration-300 group-hover:text-gold">{action.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 md:py-12 border-b border-border overflow-hidden">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.label} 
                  className="text-center animate-fade-in opacity-0 group cursor-default"
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  <div className="inline-flex items-center justify-center mb-2 transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5 md:h-6 md:w-6 text-gold transition-transform duration-300 group-hover:rotate-12" />
                  </div>
                  <div className="font-display text-xl md:text-2xl lg:text-3xl font-bold text-foreground transition-colors duration-300 group-hover:text-gold">{stat.value}</div>
                  <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-20 lg:py-28 overflow-hidden">
        <div className="container">
          <div className="text-center mb-10 md:mb-16">
            <Badge variant="navy" className="mb-4 animate-fade-in hover-scale cursor-default">Features</Badge>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 animate-fade-in stagger-1 opacity-0">
              Everything You Need for Legal Clarity
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto animate-fade-in stagger-2 opacity-0">
              From quick legal questions to comprehensive document drafting, 
              NyayaSahay provides the tools you need.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} to={feature.href}>
                  <Card 
                    variant="interactive" 
                    className="h-full animate-fade-in opacity-0 card-hover group"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CardHeader className="p-4 md:p-6">
                      <div className="flex items-start justify-between gap-2">
                        <div className="h-10 w-10 md:h-12 md:w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-3 md:mb-4 shrink-0 transition-all duration-300 group-hover:bg-gold/20 group-hover:scale-110">
                          <Icon className="h-5 w-5 md:h-6 md:w-6 text-primary transition-all duration-300 group-hover:text-gold group-hover:rotate-6" />
                        </div>
                        <Badge variant="gold" className="text-xs shrink-0 transition-transform duration-300 group-hover:scale-105">{feature.badge}</Badge>
                      </div>
                      <CardTitle className="text-lg md:text-xl transition-colors duration-300 group-hover:text-gold">{feature.title}</CardTitle>
                      <CardDescription className="text-sm md:text-base">{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6 pt-0">
                      <Button variant="ghost" className="p-0 h-auto text-gold hover:text-gold-dark hover:bg-transparent group/btn">
                        Get Started <ArrowRight className="h-4 w-4 ml-1 transition-transform duration-300 group-hover/btn:translate-x-1" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-16 md:py-20 bg-cream-dark overflow-hidden">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="animate-slide-in-left opacity-0" style={{ animationDelay: '0.1s' }}>
              <Badge variant="gold" className="mb-4 hover-scale cursor-default">Use Cases</Badge>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
                Get Help With Common Legal Situations
              </h2>
              <p className="text-muted-foreground text-base md:text-lg mb-6 md:mb-8">
                Whether you're dealing with a tenant dispute, filing an RTI, or need to understand your consumer rights—
                NyayaSahay provides guidance grounded in Indian law.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {useCases.map((useCase, index) => (
                  <div 
                    key={useCase} 
                    className="flex items-center gap-2 animate-fade-in opacity-0 group cursor-default"
                    style={{ animationDelay: `${0.3 + index * 0.1}s` }}
                  >
                    <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-gold shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                    <span className="text-sm transition-colors duration-300 group-hover:text-gold">{useCase}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card variant="elevated" className="p-4 md:p-6 animate-slide-in-right opacity-0 hover-lift" style={{ animationDelay: '0.2s' }}>
              <div className="flex items-start gap-3 md:gap-4 mb-4 md:mb-6 pb-4 md:pb-6 border-b border-border">
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-gold/20 flex items-center justify-center shrink-0 animate-bounce-subtle">
                  <MessageSquare className="h-4 w-4 md:h-5 md:w-5 text-gold" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium mb-1 text-sm md:text-base">Example Question</p>
                  <p className="text-muted-foreground text-xs md:text-sm">
                    "My landlord hasn't returned my security deposit after 3 months. What are my legal options?"
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 md:gap-4">
                <div className="h-8 w-8 md:h-10 md:w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 animate-pulse-gold">
                  <Scale className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium mb-1 text-sm md:text-base">AI Response</p>
                  <p className="text-muted-foreground text-xs md:text-sm mb-3">
                    Under the Model Tenancy Act 2021 and your state's rent control laws, landlords must return security deposits within a specified period...
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline" className="text-[10px] md:text-xs hover-scale cursor-default">Model Tenancy Act, 2021</Badge>
                    <Badge variant="outline" className="text-[10px] md:text-xs hover-scale cursor-default">Rent Control Act</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 md:py-20 overflow-hidden">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8 md:mb-12">
              <Badge variant="navy" className="mb-4 animate-fade-in hover-scale cursor-default">
                <Shield className="h-3 w-3 mr-1" />
                Trust & Safety
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 animate-fade-in stagger-1 opacity-0">
                Built on Reliable Sources
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              <Card variant="default" className="text-center p-4 md:p-6 animate-fade-in stagger-2 opacity-0 card-hover group">
                <Gavel className="h-6 w-6 md:h-8 md:w-8 text-gold mx-auto mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <h3 className="font-display font-semibold mb-2 text-sm md:text-base transition-colors duration-300 group-hover:text-gold">Grounded in Law</h3>
                <p className="text-xs md:text-sm text-muted-foreground">
                  All answers cite specific sections from Indian statutes and court judgments.
                </p>
              </Card>

              <Card variant="default" className="text-center p-4 md:p-6 animate-fade-in stagger-3 opacity-0 card-hover group">
                <Clock className="h-6 w-6 md:h-8 md:w-8 text-gold mx-auto mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <h3 className="font-display font-semibold mb-2 text-sm md:text-base transition-colors duration-300 group-hover:text-gold">Updated Regularly</h3>
                <p className="text-xs md:text-sm text-muted-foreground">
                  Our knowledge base is updated with new amendments and landmark judgments.
                </p>
              </Card>

              <Card variant="default" className="text-center p-4 md:p-6 sm:col-span-2 md:col-span-1 animate-fade-in stagger-4 opacity-0 card-hover group">
                <Shield className="h-6 w-6 md:h-8 md:w-8 text-gold mx-auto mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                <h3 className="font-display font-semibold mb-2 text-sm md:text-base transition-colors duration-300 group-hover:text-gold">Privacy First</h3>
                <p className="text-xs md:text-sm text-muted-foreground">
                  Your queries and documents are encrypted and never shared with third parties.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-20 bg-gradient-hero overflow-hidden relative">
        {/* Animated background elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-gold/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-gold/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        </div>
        
        <div className="container relative z-10">
          <div className="max-w-2xl mx-auto text-center px-2">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground mb-4 md:mb-6 animate-fade-in">
              Ready to Get Legal Clarity?
            </h2>
            <p className="text-primary-foreground/80 text-base md:text-lg mb-6 md:mb-8 animate-fade-in stagger-1 opacity-0">
              Join thousands of Indians who use NyayaSahay to understand their legal rights.
            </p>
            <Link to="/chat">
              <Button variant="hero" size="lg" className="btn-shine animate-fade-in stagger-2 opacity-0 group">
                <MessageSquare className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                Start Your Legal Query
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
