import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  BookOpen, 
  Scale, 
  ChevronRight, 
  ExternalLink,
  FileText,
  Calendar,
  Hash
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LawDocument {
  id: string;
  title: string;
  shortTitle: string;
  type: "act" | "constitution" | "judgment";
  year: number;
  sections: number;
  description: string;
  keyTopics: string[];
  externalLink?: string;
}

const laws: LawDocument[] = [
  {
    id: "constitution",
    title: "The Constitution of India",
    shortTitle: "Constitution",
    type: "constitution",
    year: 1950,
    sections: 470,
    description: "The supreme law of India that lays down the framework defining fundamental political principles, establishes the structure, procedures, powers and duties of government institutions, and sets out fundamental rights, directive principles, and the duties of citizens.",
    keyTopics: ["Fundamental Rights", "Directive Principles", "Federalism", "Judiciary", "Citizenship", "Amendments"],
    externalLink: "https://legislative.gov.in/constitution-of-india/"
  },
  {
    id: "ipc",
    title: "Indian Penal Code, 1860",
    shortTitle: "IPC",
    type: "act",
    year: 1860,
    sections: 511,
    description: "The main criminal code of India that covers all substantive aspects of criminal law. It was drafted in 1860 and came into force in colonial India during the British Raj in 1862.",
    keyTopics: ["Criminal Offenses", "Punishment", "Property Crimes", "Assault", "Murder", "Cheating", "Defamation"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/indian-penal-code-1860/"
  },
  {
    id: "cpc",
    title: "Code of Civil Procedure, 1908",
    shortTitle: "CPC",
    type: "act",
    year: 1908,
    sections: 158,
    description: "The procedural law that governs the functioning of civil courts in India. It sets out the rules and procedures for filing civil cases, their adjudication, and execution of decrees and orders.",
    keyTopics: ["Civil Suits", "Jurisdiction", "Pleadings", "Appeals", "Execution", "Interlocutory Orders"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/code-civil-procedure-1908/"
  },
  {
    id: "crpc",
    title: "Code of Criminal Procedure, 1973",
    shortTitle: "CrPC",
    type: "act",
    year: 1973,
    sections: 484,
    description: "The main legislation on procedure for administration of criminal law in India. It provides the machinery for the investigation of crime, apprehension of suspected criminals, collection of evidence, determination of guilt or innocence, and the imposition of penalties on the guilty.",
    keyTopics: ["Arrest", "Bail", "FIR", "Trial", "Investigation", "Appeals", "Magistrate Powers"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/code-criminal-procedure-1973/"
  },
  {
    id: "evidence",
    title: "Indian Evidence Act, 1872",
    shortTitle: "Evidence Act",
    type: "act",
    year: 1872,
    sections: 167,
    description: "The law that governs the admissibility of evidence in Indian courts. It deals with the rules of evidence, burden of proof, relevancy of facts, admissions, confessions, and other related matters.",
    keyTopics: ["Burden of Proof", "Relevancy", "Admissions", "Confessions", "Witnesses", "Documentary Evidence"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/indian-evidence-act-1872/"
  },
  {
    id: "contract",
    title: "Indian Contract Act, 1872",
    shortTitle: "Contract Act",
    type: "act",
    year: 1872,
    sections: 266,
    description: "The law that governs contract formation and enforcement in India. It outlines the framework for business transactions and is critical for commercial law in the country.",
    keyTopics: ["Offer & Acceptance", "Consideration", "Capacity", "Free Consent", "Void Agreements", "Breach", "Remedies"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/indian-contract-act-1872/"
  },
  {
    id: "transfer",
    title: "Transfer of Property Act, 1882",
    shortTitle: "TPA",
    type: "act",
    year: 1882,
    sections: 137,
    description: "Regulates the transfer of property between living persons. It deals with various modes of transferring property such as sale, mortgage, lease, exchange, and gift.",
    keyTopics: ["Sale", "Mortgage", "Lease", "Gift", "Exchange", "Actionable Claims", "Tenant Rights"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/transfer-property-act-1882/"
  },
  {
    id: "specific-relief",
    title: "Specific Relief Act, 1963",
    shortTitle: "Specific Relief",
    type: "act",
    year: 1963,
    sections: 45,
    description: "Provides for specific relief to persons for the purpose of enforcing individual civil rights. It deals with recovery of possession of property, specific performance of contracts, and injunctions.",
    keyTopics: ["Specific Performance", "Injunctions", "Recovery of Possession", "Declaratory Decrees", "Rectification"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/specific-relief-act-1963/"
  },
  {
    id: "hindu-marriage",
    title: "Hindu Marriage Act, 1955",
    shortTitle: "HMA",
    type: "act",
    year: 1955,
    sections: 30,
    description: "Codifies the law relating to marriage among Hindus. It provides for conditions of a valid Hindu marriage, registration of marriage, restitution of conjugal rights, judicial separation, nullity of marriage, and divorce.",
    keyTopics: ["Hindu Marriage", "Divorce", "Maintenance", "Custody", "Judicial Separation", "Restitution"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/hindu-marriage-act-1955/"
  },
  {
    id: "muslim-law",
    title: "Muslim Personal Law (Shariat) Application Act, 1937",
    shortTitle: "Shariat Act",
    type: "act",
    year: 1937,
    sections: 6,
    description: "Provides for the application of Muslim Personal Law (Shariat) to Muslims in India in matters relating to family affairs.",
    keyTopics: ["Muslim Marriage", "Talaq", "Mehr", "Maintenance", "Inheritance", "Waqf"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/muslim-personal-law-shariat-application-act-1937/"
  },
  {
    id: "special-marriage",
    title: "Special Marriage Act, 1954",
    shortTitle: "SMA",
    type: "act",
    year: 1954,
    sections: 52,
    description: "A civil marriage law that allows people from different religions or castes to marry. It provides a special form of marriage for people of India and all Indian nationals in foreign countries, irrespective of the religion or faith followed by either party.",
    keyTopics: ["Civil Marriage", "Inter-faith Marriage", "Registration", "Divorce", "Maintenance", "Succession"],
    externalLink: "https://legislative.gov.in/actsofparliamentfromtheyear/special-marriage-act-1954/"
  },
  {
    id: "rti",
    title: "Right to Information Act, 2005",
    shortTitle: "RTI Act",
    type: "act",
    year: 2005,
    sections: 31,
    description: "Mandates timely response to citizen requests for government information. It aims to promote transparency and accountability in the working of every public authority.",
    keyTopics: ["Information Access", "Public Authority", "PIO", "Appeals", "Exemptions", "Penalties"],
    externalLink: "https://rti.gov.in/"
  },
  {
    id: "domestic-violence",
    title: "Protection of Women from Domestic Violence Act, 2005",
    shortTitle: "DV Act",
    type: "act",
    year: 2005,
    sections: 37,
    description: "Provides protection to women from domestic violence. It covers those women who are or have been in a relationship with the abuser where both parties have lived together in a shared household.",
    keyTopics: ["Domestic Violence", "Protection Orders", "Residence Orders", "Monetary Relief", "Custody", "Shared Household"],
    externalLink: "https://wcd.nic.in/womendevelopment/national-commission-women"
  },
  {
    id: "cpa",
    title: "Consumer Protection Act, 2019",
    shortTitle: "CPA 2019",
    type: "act",
    year: 2019,
    sections: 107,
    description: "Protects the interests of consumers by establishing authorities for timely and effective administration and settlement of consumers' disputes. It provides for protection of the rights of consumers as a class.",
    keyTopics: ["Consumer Rights", "Product Liability", "E-commerce", "Consumer Forums", "Complaints", "Unfair Trade Practices"],
    externalLink: "https://consumerhelpline.gov.in/"
  },
];

const judgments = [
  {
    id: "j1",
    title: "Kesavananda Bharati v. State of Kerala",
    court: "Supreme Court",
    year: 1973,
    summary: "Established the Basic Structure doctrine limiting Parliament's amending power.",
    link: "https://indiankanoon.org/doc/257876/"
  },
  {
    id: "j2",
    title: "Maneka Gandhi v. Union of India",
    court: "Supreme Court",
    year: 1978,
    summary: "Expanded the scope of Article 21, right to life includes right to live with dignity.",
    link: "https://indiankanoon.org/doc/1766147/"
  },
  {
    id: "j3",
    title: "Vishaka v. State of Rajasthan",
    court: "Supreme Court",
    year: 1997,
    summary: "Guidelines against sexual harassment at workplace, led to POSH Act.",
    link: "https://indiankanoon.org/doc/1031794/"
  },
  {
    id: "j4",
    title: "K.S. Puttaswamy v. Union of India",
    court: "Supreme Court",
    year: 2017,
    summary: "Right to Privacy declared a fundamental right under Article 21.",
    link: "https://indiankanoon.org/doc/127517806/"
  },
  {
    id: "j5",
    title: "Navtej Singh Johar v. Union of India",
    court: "Supreme Court",
    year: 2018,
    summary: "Decriminalized consensual homosexual acts by reading down Section 377 of IPC.",
    link: "https://indiankanoon.org/doc/168671544/"
  },
  {
    id: "j6",
    title: "Indian Young Lawyers Association v. State of Kerala",
    court: "Supreme Court",
    year: 2018,
    summary: "Sabarimala case - Women of all ages allowed entry into Sabarimala temple.",
    link: "https://indiankanoon.org/doc/163639357/"
  },
];

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | "act" | "constitution" | "judgment">("all");
  const [selectedLaw, setSelectedLaw] = useState<LawDocument | null>(null);

  const filteredLaws = laws.filter((law) => {
    const matchesSearch =
      law.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      law.shortTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      law.keyTopics.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = selectedType === "all" || law.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleExternalLink = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge variant="gold" className="mb-4">
            <BookOpen className="h-3 w-3 mr-1" />
            Law Explorer
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
            Explore Indian Laws
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Browse through the Constitution, Acts, and landmark judgments. 
            Search by topic or section to find relevant legal provisions.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              className="pl-12 h-14 text-base"
              placeholder="Search laws, sections, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 mt-4 justify-center">
            {[
              { value: "all", label: "All" },
              { value: "constitution", label: "Constitution" },
              { value: "act", label: "Acts" },
              { value: "judgment", label: "Judgments" },
            ].map((type) => (
              <Button
                key={type.value}
                variant={selectedType === type.value ? "hero" : "outline"}
                size="sm"
                onClick={() => setSelectedType(type.value as typeof selectedType)}
              >
                {type.label}
              </Button>
            ))}
          </div>
        </div>

        {!selectedLaw ? (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Laws List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                <Scale className="h-5 w-5 text-gold" />
                Acts & Constitution ({filteredLaws.length})
              </h3>

              {filteredLaws.map((law) => (
                <Card
                  key={law.id}
                  variant="interactive"
                  className="cursor-pointer"
                  onClick={() => setSelectedLaw(law)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          "h-12 w-12 rounded-lg flex items-center justify-center shrink-0",
                          law.type === "constitution"
                            ? "bg-gold/20"
                            : "bg-primary/10"
                        )}
                      >
                        {law.type === "constitution" ? (
                          <Scale className="h-6 w-6 text-gold" />
                        ) : (
                          <FileText className="h-6 w-6 text-primary" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h4 className="font-display font-semibold">
                            {law.title}
                          </h4>
                          <Badge
                            variant={law.type === "constitution" ? "gold" : "navy"}
                          >
                            {law.shortTitle}
                          </Badge>
                        </div>

                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {law.description}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {law.year}
                          </span>
                          <span className="flex items-center gap-1">
                            <Hash className="h-3 w-3" />
                            {law.sections} sections
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1 mt-3">
                          {law.keyTopics.slice(0, 3).map((topic) => (
                            <Badge
                              key={topic}
                              variant="outline"
                              className="text-xs"
                            >
                              {topic}
                            </Badge>
                          ))}
                          {law.keyTopics.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{law.keyTopics.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Landmark Judgments Sidebar */}
            <div>
              <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
                <Scale className="h-5 w-5 text-gold" />
                Landmark Judgments
              </h3>

              <div className="space-y-3">
                {judgments.map((judgment) => (
                  <Card key={judgment.id} variant="default" className="p-4">
                    <h4 className="font-semibold text-sm mb-1 line-clamp-2">
                      {judgment.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <span>{judgment.court}</span>
                      <span>•</span>
                      <span>{judgment.year}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {judgment.summary}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2 p-0 h-auto text-xs text-gold hover:text-gold-dark hover:bg-transparent"
                      onClick={() => handleExternalLink(judgment.link)}
                    >
                      View on SCI <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Law Detail View */
          <div className="max-w-4xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={() => setSelectedLaw(null)}
            >
              ← Back to Laws
            </Button>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "h-14 w-14 rounded-lg flex items-center justify-center shrink-0",
                      selectedLaw.type === "constitution"
                        ? "bg-gold/20"
                        : "bg-primary/10"
                    )}
                  >
                    {selectedLaw.type === "constitution" ? (
                      <Scale className="h-7 w-7 text-gold" />
                    ) : (
                      <FileText className="h-7 w-7 text-primary" />
                    )}
                  </div>
                  <div>
                    <Badge
                      variant={selectedLaw.type === "constitution" ? "gold" : "navy"}
                      className="mb-2"
                    >
                      {selectedLaw.shortTitle}
                    </Badge>
                    <CardTitle className="text-2xl">{selectedLaw.title}</CardTitle>
                    <CardDescription className="mt-2">
                      {selectedLaw.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-display font-bold text-gold">
                      {selectedLaw.year}
                    </p>
                    <p className="text-xs text-muted-foreground">Year Enacted</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-display font-bold text-primary">
                      {selectedLaw.sections}
                    </p>
                    <p className="text-xs text-muted-foreground">Sections</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-display font-bold text-foreground">
                      {selectedLaw.keyTopics.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Key Topics</p>
                  </div>
                  <div className="text-center p-4 bg-muted/50 rounded-lg">
                    <p className="text-2xl font-display font-bold text-emerald-600">
                      Active
                    </p>
                    <p className="text-xs text-muted-foreground">Status</p>
                  </div>
                </div>

                {/* Key Topics */}
                <div>
                  <h4 className="font-semibold mb-3">Key Topics Covered</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedLaw.keyTopics.map((topic) => (
                      <Badge key={topic} variant="outline" className="text-sm py-1 px-3">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
                  {selectedLaw.externalLink && (
                    <Button 
                      variant="hero"
                      onClick={() => handleExternalLink(selectedLaw.externalLink!)}
                    >
                      <BookOpen className="h-4 w-4" />
                      Read Full Text
                    </Button>
                  )}
                  <Button variant="outline">
                    <Search className="h-4 w-4" />
                    Search Sections
                  </Button>
                  {selectedLaw.externalLink && (
                    <Button 
                      variant="outline"
                      onClick={() => handleExternalLink(selectedLaw.externalLink!)}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Official Source
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
