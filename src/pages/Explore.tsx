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
}

const laws: LawDocument[] = [
  {
    id: "constitution",
    title: "The Constitution of India",
    shortTitle: "Constitution",
    type: "constitution",
    year: 1950,
    sections: 470,
    description: "The supreme law of India, laying down the framework for political principles, procedures, powers, and duties of government institutions.",
    keyTopics: ["Fundamental Rights", "Directive Principles", "Federalism", "Judiciary", "Citizenship"],
  },
  {
    id: "ipc",
    title: "Indian Penal Code, 1860",
    shortTitle: "IPC",
    type: "act",
    year: 1860,
    sections: 511,
    description: "The main criminal code of India, covering all substantive aspects of criminal law.",
    keyTopics: ["Criminal Offenses", "Punishment", "Property Crimes", "Assault", "Murder"],
  },
  {
    id: "crpc",
    title: "Code of Criminal Procedure, 1973",
    shortTitle: "CrPC",
    type: "act",
    year: 1973,
    sections: 484,
    description: "The main legislation providing the machinery for investigation of crime, apprehension of suspected criminals, and collection of evidence.",
    keyTopics: ["Arrest", "Bail", "Trial", "Investigation", "Appeals"],
  },
  {
    id: "cpa",
    title: "Consumer Protection Act, 2019",
    shortTitle: "CPA 2019",
    type: "act",
    year: 2019,
    sections: 107,
    description: "An Act to provide for protection of the interests of consumers and for the said purpose, to establish authorities for timely and effective administration.",
    keyTopics: ["Consumer Rights", "Product Liability", "E-commerce", "Consumer Forums", "Complaints"],
  },
  {
    id: "rti",
    title: "Right to Information Act, 2005",
    shortTitle: "RTI Act",
    type: "act",
    year: 2005,
    sections: 31,
    description: "An Act to provide for setting out the practical regime of right to information for citizens to secure access to information under the control of public authorities.",
    keyTopics: ["Information Access", "Public Authority", "PIO", "Appeals", "Exemptions"],
  },
  {
    id: "mta",
    title: "Model Tenancy Act, 2021",
    shortTitle: "MTA 2021",
    type: "act",
    year: 2021,
    sections: 48,
    description: "A model legislation to regulate renting of premises and to protect interests of landlords and tenants.",
    keyTopics: ["Rent Agreement", "Security Deposit", "Tenant Rights", "Eviction", "Rent Authority"],
  },
];

const judgments = [
  {
    id: "j1",
    title: "Kesavananda Bharati v. State of Kerala",
    court: "Supreme Court",
    year: 1973,
    summary: "Established the Basic Structure doctrine limiting Parliament's amending power.",
  },
  {
    id: "j2",
    title: "Maneka Gandhi v. Union of India",
    court: "Supreme Court",
    year: 1978,
    summary: "Expanded the scope of Article 21, right to life includes right to live with dignity.",
  },
  {
    id: "j3",
    title: "Vishaka v. State of Rajasthan",
    court: "Supreme Court",
    year: 1997,
    summary: "Guidelines against sexual harassment at workplace, led to POSH Act.",
  },
  {
    id: "j4",
    title: "K.S. Puttaswamy v. Union of India",
    court: "Supreme Court",
    year: 2017,
    summary: "Right to Privacy declared a fundamental right under Article 21.",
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
                    >
                      Read More <ExternalLink className="h-3 w-3 ml-1" />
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
                  <Button variant="hero">
                    <BookOpen className="h-4 w-4" />
                    Read Full Text
                  </Button>
                  <Button variant="outline">
                    <Search className="h-4 w-4" />
                    Search Sections
                  </Button>
                  <Button variant="outline">
                    <ExternalLink className="h-4 w-4" />
                    Official Source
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
