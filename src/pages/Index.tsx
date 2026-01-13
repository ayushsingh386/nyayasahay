import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/hooks/useLanguage";
import { ScrollReveal, StaggerReveal } from "@/hooks/useScrollReveal";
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
          <StaggerReveal 
            className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4"
            animation="scale"
            staggerDelay={80}
          >
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.label} to={action.href}>
                  <Card 
                    variant="interactive" 
                    className="h-full card-hover group"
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
          </StaggerReveal>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 md:py-12 border-b border-border overflow-hidden">
        <div className="container">
          <StaggerReveal 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
            animation="fade-up"
            staggerDelay={100}
          >
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.label} 
                  className="text-center group cursor-default"
                >
                  <div className="inline-flex items-center justify-center mb-2 transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5 md:h-6 md:w-6 text-gold transition-transform duration-300 group-hover:rotate-12" />
                  </div>
                  <div className="font-display text-xl md:text-2xl lg:text-3xl font-bold text-foreground transition-colors duration-300 group-hover:text-gold">{stat.value}</div>
                  <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </StaggerReveal>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-20 lg:py-28 overflow-hidden">
        <div className="container">
          <ScrollReveal animation="fade-up" className="text-center mb-10 md:mb-16">
            <Badge variant="navy" className="mb-4 hover-scale cursor-default">Features</Badge>
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
              Everything You Need for Legal Clarity
            </h2>
            <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
              From quick legal questions to comprehensive document drafting, 
              NyayaSahay provides the tools you need.
            </p>
          </ScrollReveal>

          <StaggerReveal 
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6"
            animation="scale"
            staggerDelay={100}
          >
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} to={feature.href}>
                  <Card 
                    variant="interactive" 
                    className="h-full card-hover group"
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
          </StaggerReveal>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-16 md:py-20 bg-cream-dark overflow-hidden">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <ScrollReveal animation="fade-left">
              <Badge variant="gold" className="mb-4 hover-scale cursor-default">Use Cases</Badge>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4 md:mb-6">
                Get Help With Common Legal Situations
              </h2>
              <p className="text-muted-foreground text-base md:text-lg mb-6 md:mb-8">
                Whether you're dealing with a tenant dispute, filing an RTI, or need to understand your consumer rights—
                NyayaSahay provides guidance grounded in Indian law.
              </p>
              
              <StaggerReveal 
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                animation="fade-up"
                staggerDelay={80}
              >
                {useCases.map((useCase) => (
                  <div 
                    key={useCase} 
                    className="flex items-center gap-2 group cursor-default"
                  >
                    <CheckCircle2 className="h-4 w-4 md:h-5 md:w-5 text-gold shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                    <span className="text-sm transition-colors duration-300 group-hover:text-gold">{useCase}</span>
                  </div>
                ))}
              </StaggerReveal>
            </ScrollReveal>

            <ScrollReveal animation="fade-right" delay={150}>
              <Card variant="elevated" className="p-4 md:p-6 hover-lift">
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
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 md:py-20 overflow-hidden">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal animation="fade-up" className="text-center mb-8 md:mb-12">
              <Badge variant="navy" className="mb-4 hover-scale cursor-default">
                <Shield className="h-3 w-3 mr-1" />
                Trust & Safety
              </Badge>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold mb-4">
                Built on Reliable Sources
              </h2>
            </ScrollReveal>

            <StaggerReveal 
              className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"
              animation="scale"
              staggerDelay={120}
            >
              {[
                { icon: Gavel, title: "Grounded in Law", desc: "All answers cite specific sections from Indian statutes and court judgments." },
                { icon: Clock, title: "Updated Regularly", desc: "Our knowledge base is updated with new amendments and landmark judgments." },
                { icon: Shield, title: "Privacy First", desc: "Your queries and documents are encrypted and never shared with third parties.", extraClass: "sm:col-span-2 md:col-span-1" }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} variant="default" className={`text-center p-4 md:p-6 card-hover group ${item.extraClass || ''}`}>
                    <Icon className="h-6 w-6 md:h-8 md:w-8 text-gold mx-auto mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
                    <h3 className="font-display font-semibold mb-2 text-sm md:text-base transition-colors duration-300 group-hover:text-gold">{item.title}</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">{item.desc}</p>
                  </Card>
                );
              })}
            </StaggerReveal>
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
          <ScrollReveal animation="blur" className="max-w-2xl mx-auto text-center px-2">
            <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-primary-foreground mb-4 md:mb-6">
              Ready to Get Legal Clarity?
            </h2>
            <p className="text-primary-foreground/80 text-base md:text-lg mb-6 md:mb-8">
              Join thousands of Indians who use NyayaSahay to understand their legal rights.
            </p>
            <Link to="/chat">
              <Button variant="hero" size="lg" className="btn-shine group">
                <MessageSquare className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
                Start Your Legal Query
              </Button>
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </Layout>
  );
}
