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

interface Judgment {
  id: string;
  title: string;
  court: string;
  year: number;
  summary: string;
  legalPrinciples: string[];
  category: string;
  link: string;
}

const judgments: Judgment[] = [
  {
    id: "j1",
    title: "Kesavananda Bharati v. State of Kerala",
    court: "Supreme Court",
    year: 1973,
    summary: "The 13-judge bench established the Basic Structure doctrine, holding that while Parliament has wide powers to amend the Constitution, it cannot alter its basic structure including supremacy of the Constitution, republican and democratic form of government, secular character, separation of powers, and federal character.",
    legalPrinciples: ["Basic Structure Doctrine", "Limitation on Amending Power", "Constitutional Supremacy"],
    category: "Constitutional Law",
    link: "https://indiankanoon.org/doc/257876/"
  },
  {
    id: "j2",
    title: "Maneka Gandhi v. Union of India",
    court: "Supreme Court",
    year: 1978,
    summary: "Revolutionized Article 21 interpretation by holding that the right to life is not merely a physical right but includes the right to live with human dignity. Established that procedure established by law must be fair, just, and reasonable, not arbitrary or fanciful.",
    legalPrinciples: ["Right to Life with Dignity", "Due Process", "Procedure Must Be Just and Fair"],
    category: "Fundamental Rights",
    link: "https://indiankanoon.org/doc/1766147/"
  },
  {
    id: "j3",
    title: "Vishaka v. State of Rajasthan",
    court: "Supreme Court",
    year: 1997,
    summary: "In the absence of legislation, the Supreme Court laid down binding guidelines to prevent sexual harassment of women at workplace. These Vishaka Guidelines remained in force until the enactment of the Sexual Harassment of Women at Workplace Act, 2013 (POSH Act).",
    legalPrinciples: ["Workplace Safety", "Gender Equality", "Judicial Legislation"],
    category: "Women's Rights",
    link: "https://indiankanoon.org/doc/1031794/"
  },
  {
    id: "j4",
    title: "K.S. Puttaswamy v. Union of India",
    court: "Supreme Court",
    year: 2017,
    summary: "A 9-judge bench unanimously declared that the Right to Privacy is a fundamental right protected under Articles 14, 19, and 21 of the Constitution. Privacy includes bodily integrity, personal autonomy, informational self-determination, and protection from state and non-state actors.",
    legalPrinciples: ["Right to Privacy", "Informational Self-Determination", "Bodily Autonomy"],
    category: "Fundamental Rights",
    link: "https://indiankanoon.org/doc/127517806/"
  },
  {
    id: "j5",
    title: "Navtej Singh Johar v. Union of India",
    court: "Supreme Court",
    year: 2018,
    summary: "Decriminalized consensual homosexual acts between adults by reading down Section 377 of IPC. The Court held that sexual orientation is an intrinsic part of identity and denying LGBT persons their right to sexuality violates their dignity, privacy, and right to equality.",
    legalPrinciples: ["LGBTQ Rights", "Right to Sexual Autonomy", "Non-Discrimination"],
    category: "Fundamental Rights",
    link: "https://indiankanoon.org/doc/168671544/"
  },
  {
    id: "j6",
    title: "Indian Young Lawyers Association v. State of Kerala",
    court: "Supreme Court",
    year: 2018,
    summary: "Sabarimala case - The Court held that the ban on entry of women aged 10-50 into the Sabarimala temple was unconstitutional. It ruled that devotion cannot be subjected to gender discrimination and that the right to practice religion cannot override fundamental rights.",
    legalPrinciples: ["Religious Freedom", "Gender Equality", "Constitutional Morality"],
    category: "Religious Rights",
    link: "https://indiankanoon.org/doc/163639357/"
  },
  {
    id: "j7",
    title: "A.K. Gopalan v. State of Madras",
    court: "Supreme Court",
    year: 1950,
    summary: "One of the earliest constitutional cases where the Court adopted a narrow interpretation of fundamental rights, treating each article as mutually exclusive. This was later overruled by the broader interpretation in Maneka Gandhi case.",
    legalPrinciples: ["Preventive Detention", "Personal Liberty", "Early Constitutional Interpretation"],
    category: "Constitutional Law",
    link: "https://indiankanoon.org/doc/1857950/"
  },
  {
    id: "j8",
    title: "Golaknath v. State of Punjab",
    court: "Supreme Court",
    year: 1967,
    summary: "The Court held that Parliament cannot amend fundamental rights as they are transcendental and immutable. Though later overruled by Kesavananda Bharati, it sparked the debate on amending power that led to the Basic Structure doctrine.",
    legalPrinciples: ["Unamendability of Fundamental Rights", "Constitutional Supremacy"],
    category: "Constitutional Law",
    link: "https://indiankanoon.org/doc/120358/"
  },
  {
    id: "j9",
    title: "Indra Sawhney v. Union of India",
    court: "Supreme Court",
    year: 1992,
    summary: "The Mandal Commission case established the 50% ceiling on reservations, excluded the creamy layer from OBC reservations, and upheld reservations as a means to achieve substantive equality. It laid down detailed criteria for identifying backward classes.",
    legalPrinciples: ["50% Reservation Ceiling", "Creamy Layer Exclusion", "Substantive Equality"],
    category: "Reservation Law",
    link: "https://indiankanoon.org/doc/1363234/"
  },
  {
    id: "j10",
    title: "M.C. Mehta v. Union of India",
    court: "Supreme Court",
    year: 1986,
    summary: "The Oleum Gas Leak case established the principle of Absolute Liability for industries engaged in hazardous activities. Unlike strict liability, no exceptions apply, and compensation must be proportionate to the magnitude and capacity of the enterprise.",
    legalPrinciples: ["Absolute Liability", "Polluter Pays Principle", "Environmental Protection"],
    category: "Environmental Law",
    link: "https://indiankanoon.org/doc/1486949/"
  },
  {
    id: "j11",
    title: "S.R. Bommai v. Union of India",
    court: "Supreme Court",
    year: 1994,
    summary: "Laid down strict guidelines for President's Rule under Article 356. The Court held that secularism is a basic feature of the Constitution, and the President's satisfaction for imposing emergency is subject to judicial review.",
    legalPrinciples: ["Federalism", "Secularism as Basic Feature", "Judicial Review of Article 356"],
    category: "Constitutional Law",
    link: "https://indiankanoon.org/doc/60799/"
  },
  {
    id: "j12",
    title: "NALSA v. Union of India",
    court: "Supreme Court",
    year: 2014,
    summary: "Recognized transgender persons as the 'third gender' and affirmed their fundamental rights. The Court directed the government to treat them as socially and educationally backward classes, entitled to reservations in education and employment.",
    legalPrinciples: ["Third Gender Recognition", "Transgender Rights", "Self-Identification"],
    category: "LGBTQ Rights",
    link: "https://indiankanoon.org/doc/193543132/"
  },
  {
    id: "j13",
    title: "Shreya Singhal v. Union of India",
    court: "Supreme Court",
    year: 2015,
    summary: "Struck down Section 66A of the IT Act as unconstitutional for being vague and overbroad, violating free speech. The Court distinguished between discussion, advocacy, and incitement, protecting online free speech.",
    legalPrinciples: ["Online Free Speech", "Vagueness Doctrine", "Chilling Effect on Speech"],
    category: "Digital Rights",
    link: "https://indiankanoon.org/doc/110813550/"
  },
  {
    id: "j14",
    title: "Common Cause v. Union of India",
    court: "Supreme Court",
    year: 2018,
    summary: "Recognized the right to die with dignity as a fundamental right. The Court allowed passive euthanasia and laid down guidelines for living wills (advance medical directives), giving individuals control over end-of-life decisions.",
    legalPrinciples: ["Right to Die with Dignity", "Passive Euthanasia", "Living Will"],
    category: "Right to Life",
    link: "https://indiankanoon.org/doc/184449972/"
  },
  {
    id: "j15",
    title: "Shayara Bano v. Union of India",
    court: "Supreme Court",
    year: 2017,
    summary: "Declared instant Triple Talaq (talaq-e-biddat) as unconstitutional and violative of Article 14. The practice was held to be arbitrary and not an essential religious practice, leading to the Muslim Women (Protection of Rights on Marriage) Act, 2019.",
    legalPrinciples: ["Gender Justice", "Essential Religious Practice Test", "Arbitrariness"],
    category: "Personal Law",
    link: "https://indiankanoon.org/doc/115701246/"
  },
  {
    id: "j16",
    title: "Joseph Shine v. Union of India",
    court: "Supreme Court",
    year: 2018,
    summary: "Struck down Section 497 of IPC that criminalized adultery, holding it unconstitutional for treating women as chattels of their husbands. The Court recognized women's sexual autonomy and equality in marriage.",
    legalPrinciples: ["Women's Sexual Autonomy", "Equality in Marriage", "Decriminalization"],
    category: "Women's Rights",
    link: "https://indiankanoon.org/doc/30275958/"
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
                Landmark Judgments ({judgments.length})
              </h3>

              <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                {judgments.map((judgment) => (
                  <Card key={judgment.id} variant="default" className="p-4 hover:shadow-md transition-shadow group">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h4 className="font-semibold text-sm line-clamp-2 group-hover:text-gold transition-colors">
                        {judgment.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                      <Badge variant="outline" className="text-[10px] py-0">{judgment.category}</Badge>
                      <span>•</span>
                      <span>{judgment.year}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-3">
                      {judgment.summary}
                    </p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {judgment.legalPrinciples.slice(0, 2).map((principle) => (
                        <Badge key={principle} variant="gold" className="text-[10px] py-0">
                          {principle}
                        </Badge>
                      ))}
                      {judgment.legalPrinciples.length > 2 && (
                        <Badge variant="outline" className="text-[10px] py-0">
                          +{judgment.legalPrinciples.length - 2}
                        </Badge>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-0 h-auto text-xs text-gold hover:text-gold-dark hover:bg-transparent"
                      onClick={() => handleExternalLink(judgment.link)}
                    >
                      Read Full Judgment <ExternalLink className="h-3 w-3 ml-1" />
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
