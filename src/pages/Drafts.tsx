import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollReveal, StaggerReveal } from "@/hooks/useScrollReveal";
import { 
  FileText, 
  ChevronRight, 
  Download, 
  Copy, 
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  Home,
  ShoppingCart,
  Gavel,
  Scale,
  Heart,
  Shield,
  Briefcase
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface DraftTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: React.ElementType;
  relatedLaw: string;
  fields: { name: string; label: string; placeholder: string; type?: string }[];
}

const templates: DraftTemplate[] = [
  {
    id: "legal-notice",
    title: "Legal Notice",
    description: "Send a formal legal notice to demand action or warn of legal proceedings",
    category: "General",
    icon: Gavel,
    relatedLaw: "Code of Civil Procedure, 1908",
    fields: [
      { name: "recipientName", label: "Recipient Name", placeholder: "Full name of the recipient" },
      { name: "recipientAddress", label: "Recipient Address", placeholder: "Complete address" },
      { name: "subject", label: "Subject Matter", placeholder: "Brief subject of the notice" },
      { name: "grievance", label: "Grievance Details", placeholder: "Describe the issue in detail", type: "textarea" },
      { name: "demand", label: "Your Demand", placeholder: "What action do you want taken?", type: "textarea" },
    ],
  },
  {
    id: "tenant-notice",
    title: "Tenant Deposit Notice",
    description: "Demand return of security deposit from landlord under Transfer of Property Act",
    category: "Property",
    icon: Home,
    relatedLaw: "Transfer of Property Act, 1882 - Section 108",
    fields: [
      { name: "landlordName", label: "Landlord Name", placeholder: "Full name of landlord" },
      { name: "landlordAddress", label: "Landlord Address", placeholder: "Complete address" },
      { name: "propertyAddress", label: "Property Address", placeholder: "Address of rented property" },
      { name: "depositAmount", label: "Deposit Amount", placeholder: "₹ Amount paid" },
      { name: "vacatingDate", label: "Vacating Date", placeholder: "Date you vacated" },
    ],
  },
  {
    id: "consumer-complaint",
    title: "Consumer Complaint",
    description: "File a complaint under Consumer Protection Act, 2019 for defective goods or services",
    category: "Consumer",
    icon: ShoppingCart,
    relatedLaw: "Consumer Protection Act, 2019 - Section 35",
    fields: [
      { name: "companyName", label: "Company Name", placeholder: "Name of the business" },
      { name: "productService", label: "Product/Service", placeholder: "What did you purchase?" },
      { name: "purchaseDate", label: "Purchase Date", placeholder: "Date of purchase" },
      { name: "invoiceNumber", label: "Invoice/Receipt Number", placeholder: "Transaction reference" },
      { name: "issueDescription", label: "Issue Description", placeholder: "Describe the defect or deficiency", type: "textarea" },
      { name: "reliefSought", label: "Relief Sought", placeholder: "Refund, replacement, compensation amount?", type: "textarea" },
    ],
  },
  {
    id: "rti-application",
    title: "RTI Application",
    description: "File a Right to Information request under RTI Act, 2005",
    category: "Government",
    icon: Building2,
    relatedLaw: "Right to Information Act, 2005 - Section 6",
    fields: [
      { name: "authority", label: "Public Authority", placeholder: "Name of the department/ministry" },
      { name: "pioAddress", label: "PIO Address", placeholder: "Address of the Public Information Officer" },
      { name: "information", label: "Information Sought", placeholder: "What specific information do you need?", type: "textarea" },
      { name: "period", label: "Time Period", placeholder: "Relevant time period for information" },
      { name: "reason", label: "Purpose (Optional)", placeholder: "Why do you need this information?" },
    ],
  },
  {
    id: "employment-notice",
    title: "Employment Dispute Notice",
    description: "Notice for employment-related issues like wrongful termination or salary dues",
    category: "Employment",
    icon: Users,
    relatedLaw: "Industrial Disputes Act, 1947",
    fields: [
      { name: "employerName", label: "Employer Name", placeholder: "Company/Employer name" },
      { name: "employerAddress", label: "Employer Address", placeholder: "Company address" },
      { name: "designation", label: "Your Designation", placeholder: "Your job title" },
      { name: "joiningDate", label: "Date of Joining", placeholder: "When you joined" },
      { name: "grievance", label: "Grievance Details", placeholder: "Describe your complaint", type: "textarea" },
      { name: "reliefSought", label: "Relief Sought", placeholder: "Salary dues, reinstatement, compensation?", type: "textarea" },
    ],
  },
  {
    id: "domestic-violence-complaint",
    title: "Domestic Violence Complaint",
    description: "Application under Protection of Women from Domestic Violence Act, 2005",
    category: "Family",
    icon: Shield,
    relatedLaw: "Protection of Women from Domestic Violence Act, 2005 - Section 12",
    fields: [
      { name: "respondentName", label: "Respondent Name", placeholder: "Name of the abuser" },
      { name: "relationship", label: "Relationship", placeholder: "Your relationship with respondent" },
      { name: "sharedHousehold", label: "Shared Household Address", placeholder: "Address where you lived together" },
      { name: "incidentDetails", label: "Incident Details", placeholder: "Describe the incidents of domestic violence", type: "textarea" },
      { name: "reliefSought", label: "Relief Sought", placeholder: "Protection order, residence order, monetary relief?", type: "textarea" },
    ],
  },
  {
    id: "divorce-petition",
    title: "Divorce Petition Notice",
    description: "Legal notice for divorce proceedings under Hindu Marriage Act or Special Marriage Act",
    category: "Family",
    icon: Heart,
    relatedLaw: "Hindu Marriage Act, 1955 / Special Marriage Act, 1954",
    fields: [
      { name: "spouseName", label: "Spouse Name", placeholder: "Full name of spouse" },
      { name: "spouseAddress", label: "Spouse Address", placeholder: "Current address of spouse" },
      { name: "marriageDate", label: "Date of Marriage", placeholder: "When you got married" },
      { name: "marriagePlace", label: "Place of Marriage", placeholder: "Where the marriage was solemnized" },
      { name: "grounds", label: "Grounds for Divorce", placeholder: "Cruelty, desertion, adultery, etc.", type: "textarea" },
    ],
  },
  {
    id: "contract-breach",
    title: "Contract Breach Notice",
    description: "Legal notice for breach of contract under Indian Contract Act, 1872",
    category: "Commercial",
    icon: Briefcase,
    relatedLaw: "Indian Contract Act, 1872 - Section 73",
    fields: [
      { name: "partyName", label: "Other Party Name", placeholder: "Name of the breaching party" },
      { name: "partyAddress", label: "Party Address", placeholder: "Address of the party" },
      { name: "contractDate", label: "Contract Date", placeholder: "When the contract was signed" },
      { name: "contractDetails", label: "Contract Details", placeholder: "Brief description of the contract terms", type: "textarea" },
      { name: "breachDetails", label: "Breach Details", placeholder: "How the contract was breached", type: "textarea" },
      { name: "damages", label: "Damages Claimed", placeholder: "Amount or relief sought" },
    ],
  },
  {
    id: "property-dispute",
    title: "Property Dispute Notice",
    description: "Legal notice for property disputes under Transfer of Property Act",
    category: "Property",
    icon: Home,
    relatedLaw: "Transfer of Property Act, 1882 / Specific Relief Act, 1963",
    fields: [
      { name: "opposingParty", label: "Opposing Party Name", placeholder: "Name of the other party" },
      { name: "partyAddress", label: "Party Address", placeholder: "Address of the other party" },
      { name: "propertyDetails", label: "Property Details", placeholder: "Description and location of property" },
      { name: "yourClaim", label: "Your Claim", placeholder: "Basis of your ownership/claim", type: "textarea" },
      { name: "dispute", label: "Nature of Dispute", placeholder: "Describe the dispute", type: "textarea" },
      { name: "reliefSought", label: "Relief Sought", placeholder: "Possession, injunction, damages?", type: "textarea" },
    ],
  },
  {
    id: "fir-complaint",
    title: "FIR Complaint Draft",
    description: "Draft complaint for filing FIR under Criminal Procedure Code",
    category: "Criminal",
    icon: Scale,
    relatedLaw: "Code of Criminal Procedure, 1973 - Section 154",
    fields: [
      { name: "policeStation", label: "Police Station", placeholder: "Name of police station" },
      { name: "incidentDate", label: "Date of Incident", placeholder: "When the incident occurred" },
      { name: "incidentTime", label: "Time of Incident", placeholder: "Approximate time" },
      { name: "incidentPlace", label: "Place of Incident", placeholder: "Where the incident occurred" },
      { name: "accusedDetails", label: "Accused Details", placeholder: "Name and description of accused if known" },
      { name: "incidentDetails", label: "Incident Details", placeholder: "Detailed description of the crime", type: "textarea" },
      { name: "witnesses", label: "Witnesses", placeholder: "Names and contact of witnesses if any" },
    ],
  },
];

const categories = ["All", "General", "Property", "Consumer", "Government", "Employment", "Family", "Commercial", "Criminal"];

export default function Drafts() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTemplate, setSelectedTemplate] = useState<DraftTemplate | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const filteredTemplates = templates.filter(
    (t) => selectedCategory === "All" || t.category === selectedCategory
  );

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    
    setTimeout(() => {
      const template = selectedTemplate!;
      let draft = "";

      switch (template.id) {
        case "rti-application":
          draft = `RIGHT TO INFORMATION APPLICATION
Under Section 6 of the Right to Information Act, 2005

To,
The Public Information Officer
${formData.authority || "[Public Authority Name]"}
${formData.pioAddress || "[PIO Address]"}

Date: ${new Date().toLocaleDateString("en-IN")}

Subject: Application for Information under RTI Act, 2005

Respected Sir/Madam,

I, the undersigned, a citizen of India, request the following information under Section 6 of the Right to Information Act, 2005:

INFORMATION SOUGHT:
${formData.information || "[Details of information required]"}

TIME PERIOD: ${formData.period || "[Relevant period]"}

${formData.reason ? `PURPOSE: ${formData.reason}` : ""}

I am enclosing the prescribed fee of Rs. 10/- (Rupees Ten Only) by way of [Indian Postal Order/DD/Cash].

I request that the information be provided within 30 days as mandated under Section 7 of the RTI Act, 2005.

Yours faithfully,

[Your Name]
[Your Address]
[Contact Number]
[Email]

Encl: Fee of Rs. 10/-`;
          break;

        case "consumer-complaint":
          draft = `CONSUMER COMPLAINT
Under Section 35 of the Consumer Protection Act, 2019

Before the District Consumer Disputes Redressal Commission
[District Name]

COMPLAINT NO: _____ OF ${new Date().getFullYear()}

IN THE MATTER OF:

[Your Name]
[Your Address]                                    ... COMPLAINANT

VERSUS

${formData.companyName || "[Company Name]"}
[Company Address]                                 ... OPPOSITE PARTY

Date: ${new Date().toLocaleDateString("en-IN")}

SUBJECT: Complaint for deficiency in service / defective goods

MOST RESPECTFULLY SHOWETH:

1. That the Complainant is a consumer as defined under Section 2(7) of the Consumer Protection Act, 2019.

2. That the Complainant purchased ${formData.productService || "[Product/Service]"} from the Opposite Party on ${formData.purchaseDate || "[Date]"}.

3. Invoice/Receipt Number: ${formData.invoiceNumber || "[Invoice Number]"}

4. NATURE OF COMPLAINT:
${formData.issueDescription || "[Description of defect/deficiency]"}

5. That the Complainant has suffered loss and injury due to the unfair trade practice/deficiency in service/defect in goods of the Opposite Party.

RELIEF SOUGHT:
${formData.reliefSought || "[Relief claimed - refund/replacement/compensation]"}

PRAYER:
In view of the facts and circumstances stated above, it is most respectfully prayed that this Hon'ble Commission may be pleased to:

a) Direct the Opposite Party to provide relief as mentioned above
b) Award compensation for mental agony and harassment
c) Award costs of this complaint

[Your Name]
Complainant

Date: ${new Date().toLocaleDateString("en-IN")}
Place: [City]`;
          break;

        case "domestic-violence-complaint":
          draft = `APPLICATION UNDER SECTION 12
Protection of Women from Domestic Violence Act, 2005

Before the Learned Judicial Magistrate First Class
[Court Name and Address]

Application No: _____ of ${new Date().getFullYear()}

IN THE MATTER OF:

[Your Name]
[Your Address]                                    ... AGGRIEVED PERSON

VERSUS

${formData.respondentName || "[Respondent Name]"}
[Respondent Address]                              ... RESPONDENT

Date: ${new Date().toLocaleDateString("en-IN")}

APPLICATION UNDER SECTION 12 OF THE PROTECTION OF WOMEN FROM DOMESTIC VIOLENCE ACT, 2005

MOST RESPECTFULLY SHOWETH:

1. That the Applicant is an aggrieved person within the meaning of Section 2(a) of the Protection of Women from Domestic Violence Act, 2005.

2. That the Applicant was in a domestic relationship with the Respondent as ${formData.relationship || "[Relationship]"}.

3. Shared Household Address: ${formData.sharedHousehold || "[Address]"}

4. INCIDENTS OF DOMESTIC VIOLENCE:
${formData.incidentDetails || "[Details of domestic violence - physical, verbal, emotional, economic abuse]"}

5. That the Respondent has committed acts of domestic violence as defined under Section 3 of the DV Act, 2005.

RELIEF SOUGHT:
${formData.reliefSought || "[Protection order, residence order, monetary relief, custody order, compensation]"}

PRAYER:
In view of the above facts, the Applicant most respectfully prays that this Hon'ble Court may be pleased to:

a) Pass a Protection Order under Section 18
b) Pass a Residence Order under Section 19
c) Grant Monetary Relief under Section 20
d) Pass any other order deemed fit

[Your Name]
Aggrieved Person

Date: ${new Date().toLocaleDateString("en-IN")}
Place: [City]

VERIFICATION:
I, [Your Name], do hereby verify that the contents of this application are true to my knowledge and belief.

Verified at [Place] on [Date]

Signature`;
          break;

        case "fir-complaint":
          draft = `FIRST INFORMATION REPORT (FIR) COMPLAINT
Under Section 154 of the Code of Criminal Procedure, 1973

To,
The Station House Officer
${formData.policeStation || "[Police Station Name]"}
[Police Station Address]

Date: ${new Date().toLocaleDateString("en-IN")}

Subject: Complaint for registration of FIR

Respected Sir/Madam,

I, the undersigned, hereby lodge this complaint and request registration of an FIR for the cognizable offence committed against me.

DETAILS OF INCIDENT:

Date of Incident: ${formData.incidentDate || "[Date]"}
Time of Incident: ${formData.incidentTime || "[Time]"}
Place of Incident: ${formData.incidentPlace || "[Place]"}

DETAILS OF ACCUSED:
${formData.accusedDetails || "[Name, description, address of accused if known]"}

DETAILED DESCRIPTION OF INCIDENT:
${formData.incidentDetails || "[Complete narration of the incident]"}

WITNESSES:
${formData.witnesses || "[Names and contact details of witnesses]"}

I request that:
1. An FIR be registered under appropriate sections of the Indian Penal Code, 1860
2. Immediate action be taken against the accused
3. Investigation be conducted promptly

I am ready to cooperate in the investigation.

Yours faithfully,

[Your Name]
[Your Address]
[Contact Number]
[Aadhaar/ID Number]

Date: ${new Date().toLocaleDateString("en-IN")}
Place: [City]`;
          break;

        default:
          draft = `LEGAL NOTICE

To,
${formData.recipientName || formData.landlordName || formData.spouseName || formData.partyName || formData.opposingParty || formData.employerName || formData.respondentName || "[Recipient Name]"}
${formData.recipientAddress || formData.landlordAddress || formData.spouseAddress || formData.partyAddress || formData.employerAddress || "[Address]"}

Date: ${new Date().toLocaleDateString("en-IN")}

Subject: ${formData.subject || template.title}

Reference: ${template.relatedLaw}

Dear Sir/Madam,

Under instructions from my client, I hereby serve upon you the following legal notice:

${formData.grievance || formData.issueDescription || formData.breachDetails || formData.dispute || formData.incidentDetails || formData.grounds || "[Your grievance details will appear here]"}

In light of the above, my client demands:

${formData.demand || formData.reliefSought || formData.damages || "[Your demands will appear here]"}

You are hereby called upon to comply with the above demands within 15 days of receipt of this notice, failing which my client will be constrained to initiate appropriate legal proceedings against you, at your risk and cost, for which you shall be solely responsible.

Please treat this notice as final opportunity to settle the matter amicably.

Yours faithfully,

[Your Name]
[Your Address]
[Your Contact]

NOTE: This is legal information only — not legal advice. Please consult a qualified advocate before sending any legal notice.`;
      }
      
      setGeneratedDraft(draft);
      setIsGenerating(false);
    }, 2000);
  };

  const handleCopy = () => {
    if (generatedDraft) {
      navigator.clipboard.writeText(generatedDraft);
      toast.success("Draft copied to clipboard!");
    }
  };

  const handleDownload = () => {
    if (generatedDraft) {
      const blob = new Blob([generatedDraft], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${selectedTemplate?.title.replace(/\s+/g, "_")}_${new Date().toISOString().split("T")[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Draft downloaded successfully!");
    }
  };

  const handleReset = () => {
    setSelectedTemplate(null);
    setFormData({});
    setGeneratedDraft(null);
  };

  return (
    <Layout>
      <div className="container py-12 md:py-20">
        {/* Header */}
        <ScrollReveal animation="fade-up">
          <div className="text-center mb-12">
            <Badge variant="gold" className="mb-4">
              <FileText className="h-3 w-3 mr-1" />
              Draft Generator
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Generate Legal Drafts
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Create professional legal documents from templates based on Indian laws. 
              Fill in your details and download ready-to-use drafts.
            </p>
          </div>
        </ScrollReveal>

        {!selectedTemplate ? (
          <>
            {/* Category Filter */}
            <ScrollReveal animation="fade-up" delay={100}>
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "hero" : "outline"}
                    size="sm"
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </ScrollReveal>

            {/* Template Grid */}
            <ScrollReveal animation="fade-up" delay={200}>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTemplates.map((template) => {
                const Icon = template.icon;
                return (
                  <Card
                    key={template.id}
                    variant="interactive"
                    className="cursor-pointer"
                    onClick={() => setSelectedTemplate(template)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="h-12 w-12 rounded-lg bg-gold/10 flex items-center justify-center">
                          <Icon className="h-6 w-6 text-gold" />
                        </div>
                        <Badge variant="navy">{template.category}</Badge>
                      </div>
                      <CardTitle className="mt-4">{template.title}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground mb-3">
                        Based on: {template.relatedLaw}
                      </p>
                      <Button variant="ghost" className="p-0 h-auto text-gold hover:text-gold-dark hover:bg-transparent">
                        Use Template <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              </div>
            </ScrollReveal>
          </>
        ) : generatedDraft ? (
          /* Generated Draft View */
          <div className="max-w-3xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={handleReset}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Templates
            </Button>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <Badge variant="success" className="mb-2">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Draft Generated
                    </Badge>
                    <CardTitle>{selectedTemplate.title}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      Based on: {selectedTemplate.relatedLaw}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="hero" size="sm" onClick={handleDownload}>
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-cream-dark rounded-lg p-6 font-mono text-sm whitespace-pre-wrap border border-border overflow-x-auto">
                  {generatedDraft}
                </div>

                <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-amber-800 mb-1">Important Disclaimer</p>
                    <p className="text-amber-700">
                      This is a template-generated draft for informational purposes only. 
                      Please have it reviewed by a qualified advocate before use. 
                      Ensure all details are accurate and legally appropriate for your situation.
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-border">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Scale className="h-4 w-4 text-gold" />
                    Recommended Next Steps
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Review all details carefully before sending
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Consult with a lawyer for case-specific modifications
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Send via registered post or email with delivery confirmation
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      Keep a copy for your records
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Form View */
          <div className="max-w-2xl mx-auto">
            <Button
              variant="ghost"
              className="mb-6"
              onClick={handleReset}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Templates
            </Button>

            <Card variant="elevated">
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-gold/10 flex items-center justify-center">
                    <selectedTemplate.icon className="h-6 w-6 text-gold" />
                  </div>
                  <div>
                    <CardTitle>{selectedTemplate.title}</CardTitle>
                    <CardDescription>{selectedTemplate.description}</CardDescription>
                    <p className="text-xs text-muted-foreground mt-1">
                      Based on: {selectedTemplate.relatedLaw}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {selectedTemplate.fields.map((field) => (
                  <div key={field.name}>
                    <label className="block text-sm font-medium mb-2">
                      {field.label}
                    </label>
                    {field.type === "textarea" ? (
                      <textarea
                        className="w-full min-h-[100px] rounded-lg border border-border bg-background px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold transition-all"
                        placeholder={field.placeholder}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                      />
                    ) : (
                      <Input
                        placeholder={field.placeholder}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleInputChange(field.name, e.target.value)}
                      />
                    )}
                  </div>
                ))}

                <div className="pt-4">
                  <Button
                    variant="hero"
                    size="lg"
                    className="w-full"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        Generating Draft...
                      </>
                    ) : (
                      <>
                        <FileText className="h-5 w-5" />
                        Generate Draft
                      </>
                    )}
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
