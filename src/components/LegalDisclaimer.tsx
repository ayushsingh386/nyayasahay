import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function LegalDisclaimer() {
  return (
    <Alert className="rounded-none border-l-0 border-r-0 border-t-0 border-b bg-[hsl(var(--warning)_/_0.08)] border-[hsl(var(--warning)_/_0.3)]">
      <AlertCircle className="h-4 w-4 text-[hsl(var(--warning))]" />
      <AlertDescription className="text-sm text-[hsl(var(--warning)_/_0.9)]">
        <strong>Legal Disclaimer:</strong> NyayaSahay provides legal information and educational content only. It is <strong>not</strong> a substitute for professional legal advice. Always consult a licensed lawyer for legal matters. The information provided should not be relied upon as legal advice for specific situations.
      </AlertDescription>
    </Alert>
  );
}
