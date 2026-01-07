import { useState } from "react";
import { MessageCircleQuestion, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQ[] = [
  {
    id: "1",
    question: "How do I file an FIR?",
    answer: "You can file an FIR at your nearest police station. Visit the station, provide details of the incident to the duty officer, and they will register your complaint. You can also file e-FIRs for certain offenses through your state's police portal. Remember to get a copy of the FIR for your records.",
    category: "Criminal Law"
  },
  {
    id: "2",
    question: "What are my rights as a tenant?",
    answer: "As a tenant in India, you have the right to: peaceful possession of the property, essential services (water, electricity), receive rent receipts, get security deposit back (minus legitimate deductions), and reasonable notice before eviction. Your landlord cannot increase rent arbitrarily or enter without notice.",
    category: "Property Law"
  },
  {
    id: "3",
    question: "How do I file a consumer complaint?",
    answer: "You can file a consumer complaint through the National Consumer Helpline (1800-11-4000), online at consumerhelpline.gov.in, or at your District Consumer Forum. Complaints can be filed for defective products, deficient services, unfair trade practices, or overcharging. Keep all bills and receipts as evidence.",
    category: "Consumer Rights"
  },
  {
    id: "4",
    question: "What is the process for filing RTI?",
    answer: "To file an RTI: 1) Write application to PIO of the concerned department, 2) Pay ₹10 fee (BPL exempt), 3) Submit via post, online portal, or in person. You should receive response within 30 days. If denied, you can appeal to the First Appellate Authority within 30 days.",
    category: "RTI"
  },
  {
    id: "5",
    question: "How can I get bail?",
    answer: "Bail can be obtained by: 1) Police station bail for bailable offenses, 2) Court bail for non-bailable offenses. Your lawyer files a bail application stating grounds. The court considers nature of offense, evidence, flight risk, and criminal history. Anticipatory bail can be sought before arrest.",
    category: "Criminal Law"
  },
  {
    id: "6",
    question: "What documents are needed for property registration?",
    answer: "Required documents include: Sale deed/agreement, title documents, encumbrance certificate (last 30 years), property tax receipts, NOC from society/builder, ID proofs of buyer and seller, PAN cards, passport photos, and stamp duty payment proof. Registration must be done at Sub-Registrar's office.",
    category: "Property Law"
  },
  {
    id: "7",
    question: "How do I file for divorce?",
    answer: "Divorce can be filed as: 1) Mutual consent - both parties agree, faster process (6-18 months), 2) Contested - one party files citing grounds like cruelty, desertion, adultery. File petition in Family Court of your jurisdiction. Consider mediation first. Maintenance and custody are decided during proceedings.",
    category: "Family Law"
  },
  {
    id: "8",
    question: "What are my rights during police arrest?",
    answer: "During arrest, you have the right to: know the reason for arrest, remain silent, legal representation, inform family/friend, be produced before magistrate within 24 hours, medical examination, and not be tortured. Police must follow due procedure. Women can only be arrested by female officers after sunset.",
    category: "Criminal Law"
  },
  {
    id: "9",
    question: "How do I register a startup?",
    answer: "To register a startup: 1) Get Digital Signature Certificate, 2) Apply for Director Identification Number, 3) Reserve company name on MCA portal, 4) File incorporation documents, 5) Get Certificate of Incorporation, 6) Apply for PAN/TAN, 7) Register on Startup India portal for benefits. Consider consulting a CA/CS.",
    category: "Corporate Law"
  },
  {
    id: "10",
    question: "What is the process for writ petition?",
    answer: "Writ petitions are filed in High Court or Supreme Court for fundamental rights violations. Types: Habeas Corpus (illegal detention), Mandamus (govt duty), Certiorari (quash order), Prohibition (stop proceeding), Quo Warranto (authority). Draft petition with facts, grounds, prayer, and supporting affidavit.",
    category: "Constitutional Law"
  }
];

const FAQChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...Array.from(new Set(faqData.map(faq => faq.category)))];

  const filteredFAQs = selectedCategory === "All" 
    ? faqData 
    : faqData.filter(faq => faq.category === selectedCategory);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
        size="icon"
      >
        {isOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <MessageCircleQuestion className="h-6 w-6" />
        )}
      </Button>

      {/* FAQ Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-3rem)] shadow-2xl border-primary/20">
          <CardHeader className="bg-primary text-primary-foreground rounded-t-lg py-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircleQuestion className="h-5 w-5" />
              Legal FAQ Assistant
            </CardTitle>
            <p className="text-sm text-primary-foreground/80 mt-1">
              Quick answers to common legal questions
            </p>
          </CardHeader>
          
          <CardContent className="p-0">
            {/* Category Filter */}
            <div className="p-3 border-b bg-muted/30">
              <ScrollArea className="w-full">
                <div className="flex gap-2 pb-1">
                  {categories.map(category => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                      className="whitespace-nowrap text-xs"
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* FAQ List */}
            <ScrollArea className="h-[400px] max-h-[50vh]">
              <div className="p-3 space-y-2">
                {filteredFAQs.map(faq => (
                  <div
                    key={faq.id}
                    className="border rounded-lg overflow-hidden bg-card hover:border-primary/50 transition-colors"
                  >
                    <button
                      onClick={() => toggleExpand(faq.id)}
                      className="w-full p-3 text-left flex items-start justify-between gap-2 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <span className="text-xs text-primary font-medium">
                          {faq.category}
                        </span>
                        <p className="text-sm font-medium text-foreground mt-1">
                          {faq.question}
                        </p>
                      </div>
                      {expandedId === faq.id ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-1" />
                      )}
                    </button>
                    
                    {expandedId === faq.id && (
                      <div className="px-3 pb-3 pt-0">
                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 italic">
                          This is general information. Consult a lawyer for specific advice.
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="p-3 border-t bg-muted/30">
              <p className="text-xs text-center text-muted-foreground">
                Need more help?{" "}
                <a href="/chat" className="text-primary hover:underline font-medium">
                  Ask our AI Assistant
                </a>
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
};

export default FAQChatbot;
