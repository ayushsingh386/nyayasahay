import { Layout } from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Scale, FileText, AlertTriangle, CheckCircle, XCircle, Gavel } from 'lucide-react';

export default function TermsOfService() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-gold/10 flex items-center justify-center">
              <FileText className="h-8 w-8 text-gold" />
            </div>
          </div>
          <h1 className="font-display text-4xl font-bold mb-4">Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: January 7, 2026</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Scale className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Acceptance of Terms</h2>
                  <p className="text-muted-foreground">
                    By accessing or using NyayaSahay, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this platform.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-500/20 bg-amber-500/5">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Important Disclaimer</h2>
                  <p className="text-muted-foreground mb-4">
                    <strong>NyayaSahay provides legal information only — not legal advice.</strong>
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Our AI-powered responses are for informational purposes only</li>
                    <li>Information provided does not constitute attorney-client relationship</li>
                    <li>Always consult a qualified advocate for specific legal matters</li>
                    <li>Verify all information with official government sources</li>
                    <li>Laws change frequently; ensure you have the most current information</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <CheckCircle className="h-6 w-6 text-green-500 shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Permitted Uses</h2>
                  <p className="text-muted-foreground mb-4">You may use NyayaSahay to:</p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Research and understand Indian laws and regulations</li>
                    <li>Generate draft legal documents for review by qualified professionals</li>
                    <li>Track your legal cases and receive updates</li>
                    <li>Connect with verified lawyers for professional consultations</li>
                    <li>Stay informed about legal news and policy changes</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <XCircle className="h-6 w-6 text-red-500 shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Prohibited Activities</h2>
                  <p className="text-muted-foreground mb-4">You agree not to:</p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Use the platform for any unlawful purpose</li>
                    <li>Attempt to gain unauthorized access to our systems</li>
                    <li>Transmit malware, viruses, or harmful code</li>
                    <li>Impersonate any person or entity</li>
                    <li>Scrape, harvest, or collect user data without permission</li>
                    <li>Use automated systems to access the platform without authorization</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Gavel className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Governing Law</h2>
                  <p className="text-muted-foreground">
                    These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or relating to these terms shall be subject to the exclusive jurisdiction of the courts located in New Delhi, India.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h2 className="font-display text-xl font-semibold mb-3">Contact Information</h2>
              <p className="text-muted-foreground">
                For any questions regarding these Terms of Service, please contact us at{' '}
                <a href="mailto:legal@nyayasahay.com" className="text-gold hover:underline">
                  legal@nyayasahay.com
                </a>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
