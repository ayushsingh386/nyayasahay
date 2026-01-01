import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Gavel
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Legal Chat",
    description: "Ask questions about Indian law and get grounded answers with citations from statutes and judgments.",
    href: "/chat",
    badge: "AI-Powered",
  },
  {
    icon: Upload,
    title: "Document Analysis",
    description: "Upload legal documents for AI-powered summarization and key clause extraction.",
    href: "/upload",
    badge: "Upload & Analyze",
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

export default function Index() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
        {/* Decorative elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-1/2 -right-1/4 w-96 h-96 bg-gold/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        </div>

        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="gold" className="mb-6 animate-fade-in">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered Legal Assistance
            </Badge>
            
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 animate-fade-in stagger-1 opacity-0">
              Legal Guidance for
              <span className="text-gold block mt-2">Every Indian Citizen</span>
            </h1>
            
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 animate-fade-in stagger-2 opacity-0 max-w-2xl mx-auto">
              Get answers grounded in Indian law, generate legal documents, and understand your rights—
              all powered by AI trained on statutes and court judgments.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in stagger-3 opacity-0">
              <Link to="/chat">
                <Button variant="hero" size="xl" className="w-full sm:w-auto">
                  <MessageSquare className="h-5 w-5" />
                  Ask a Legal Question
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="outline" size="xl" className="w-full sm:w-auto border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
                  <BookOpen className="h-5 w-5" />
                  Explore Laws
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-cream-dark border-y border-border">
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={stat.label} 
                  className="text-center animate-fade-in opacity-0"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <Icon className="h-6 w-6 text-gold mx-auto mb-2" />
                  <div className="font-display text-2xl md:text-3xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 md:py-28">
        <div className="container">
          <div className="text-center mb-16">
            <Badge variant="navy" className="mb-4">Features</Badge>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Everything You Need for Legal Clarity
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              From quick legal questions to comprehensive document drafting, 
              NyayaSahay provides the tools you need.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} to={feature.href}>
                  <Card 
                    variant="interactive" 
                    className="h-full animate-fade-in opacity-0"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                          <Icon className="h-6 w-6 text-primary" />
                        </div>
                        <Badge variant="gold">{feature.badge}</Badge>
                      </div>
                      <CardTitle className="text-xl">{feature.title}</CardTitle>
                      <CardDescription className="text-base">{feature.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="ghost" className="p-0 h-auto text-gold hover:text-gold-dark hover:bg-transparent">
                        Get Started <ArrowRight className="h-4 w-4 ml-1" />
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
      <section className="py-20 bg-cream-dark">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="gold" className="mb-4">Use Cases</Badge>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6">
                Get Help With Common Legal Situations
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Whether you're dealing with a tenant dispute, filing an RTI, or need to understand your consumer rights—
                NyayaSahay provides guidance grounded in Indian law.
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                {useCases.map((useCase, index) => (
                  <div 
                    key={useCase} 
                    className="flex items-center gap-2 animate-fade-in opacity-0"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <CheckCircle2 className="h-5 w-5 text-gold shrink-0" />
                    <span className="text-sm">{useCase}</span>
                  </div>
                ))}
              </div>
            </div>

            <Card variant="elevated" className="p-6">
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border">
                <div className="h-10 w-10 rounded-full bg-gold/20 flex items-center justify-center shrink-0">
                  <MessageSquare className="h-5 w-5 text-gold" />
                </div>
                <div>
                  <p className="font-medium mb-1">Example Question</p>
                  <p className="text-muted-foreground text-sm">
                    "My landlord hasn't returned my security deposit after 3 months. What are my legal options?"
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Scale className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium mb-1">AI Response</p>
                  <p className="text-muted-foreground text-sm mb-3">
                    Under the Model Tenancy Act 2021 and your state's rent control laws, landlords must return security deposits within a specified period...
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    <Badge variant="outline" className="text-xs">Model Tenancy Act, 2021</Badge>
                    <Badge variant="outline" className="text-xs">Rent Control Act</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="navy" className="mb-4">
                <Shield className="h-3 w-3 mr-1" />
                Trust & Safety
              </Badge>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
                Built on Reliable Sources
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card variant="default" className="text-center p-6">
                <Gavel className="h-8 w-8 text-gold mx-auto mb-4" />
                <h3 className="font-display font-semibold mb-2">Grounded in Law</h3>
                <p className="text-sm text-muted-foreground">
                  All answers cite specific sections from Indian statutes and court judgments.
                </p>
              </Card>

              <Card variant="default" className="text-center p-6">
                <Clock className="h-8 w-8 text-gold mx-auto mb-4" />
                <h3 className="font-display font-semibold mb-2">Updated Regularly</h3>
                <p className="text-sm text-muted-foreground">
                  Our knowledge base is updated with new amendments and landmark judgments.
                </p>
              </Card>

              <Card variant="default" className="text-center p-6">
                <Shield className="h-8 w-8 text-gold mx-auto mb-4" />
                <h3 className="font-display font-semibold mb-2">Privacy First</h3>
                <p className="text-sm text-muted-foreground">
                  Your queries and documents are encrypted and never shared with third parties.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
              Ready to Get Legal Clarity?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8">
              Join thousands of Indians who use NyayaSahay to understand their legal rights.
            </p>
            <Link to="/chat">
              <Button variant="hero" size="xl">
                <MessageSquare className="h-5 w-5" />
                Start Your Legal Query
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
