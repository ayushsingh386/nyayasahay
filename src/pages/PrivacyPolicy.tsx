import { Layout } from '@/components/layout/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Lock, Eye, Database, UserCheck, Mail } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 rounded-full bg-gold/10 flex items-center justify-center">
              <Shield className="h-8 w-8 text-gold" />
            </div>
          </div>
          <h1 className="font-display text-4xl font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: January 7, 2026</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Lock className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Information We Collect</h2>
                  <p className="text-muted-foreground mb-4">
                    NyayaSahay collects information you provide directly to us, including:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Account information (email address, name)</li>
                    <li>Legal queries and chat conversations</li>
                    <li>Documents you upload for analysis</li>
                    <li>Case tracking information</li>
                    <li>Usage data and preferences</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Database className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">How We Use Your Information</h2>
                  <p className="text-muted-foreground mb-4">
                    We use the information we collect to:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Provide, maintain, and improve our legal assistance services</li>
                    <li>Process and respond to your legal queries</li>
                    <li>Personalize your experience and provide relevant content</li>
                    <li>Send you notifications about case updates and legal news</li>
                    <li>Protect against fraud and unauthorized access</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Eye className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Information Sharing</h2>
                  <p className="text-muted-foreground mb-4">
                    We do not sell your personal information. We may share your information only in the following circumstances:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>With your consent or at your direction</li>
                    <li>With lawyers you choose to connect with through our platform</li>
                    <li>To comply with legal obligations or court orders</li>
                    <li>To protect the rights and safety of NyayaSahay and our users</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <UserCheck className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Your Rights</h2>
                  <p className="text-muted-foreground mb-4">
                    Under applicable Indian data protection laws, you have the right to:
                  </p>
                  <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                    <li>Access your personal information</li>
                    <li>Correct inaccurate or incomplete data</li>
                    <li>Delete your account and associated data</li>
                    <li>Opt-out of marketing communications</li>
                    <li>Request data portability</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <Mail className="h-6 w-6 text-gold shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-xl font-semibold mb-3">Contact Us</h2>
                  <p className="text-muted-foreground">
                    If you have any questions about this Privacy Policy or our data practices, please contact us at{' '}
                    <a href="mailto:privacy@nyayasahay.com" className="text-gold hover:underline">
                      privacy@nyayasahay.com
                    </a>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
