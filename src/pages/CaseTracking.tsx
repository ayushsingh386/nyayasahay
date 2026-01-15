import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ScrollReveal } from '@/hooks/useScrollReveal';
import { 
  Plus, 
  FileText, 
  Calendar, 
  Clock, 
  Building2, 
  AlertCircle,
  CheckCircle2,
  Timer,
  Gavel,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';

type CaseStatus = 'pending' | 'in_progress' | 'hearing_scheduled' | 'adjourned' | 'resolved' | 'closed';
type PracticeArea = 'criminal' | 'civil' | 'family' | 'corporate' | 'property' | 'taxation' | 'labor' | 'constitutional' | 'intellectual_property' | 'immigration';

interface Case {
  id: string;
  case_number: string;
  title: string;
  description: string | null;
  case_type: PracticeArea;
  status: CaseStatus;
  court_name: string | null;
  next_hearing_date: string | null;
  filing_date: string;
  created_at: string;
  lawyer_id: string | null;
}

interface CaseUpdate {
  id: string;
  case_id: string;
  title: string;
  description: string | null;
  update_date: string;
}

const statusConfig: Record<CaseStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', icon: <Timer className="h-3 w-3" /> },
  in_progress: { label: 'In Progress', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20', icon: <Clock className="h-3 w-3" /> },
  hearing_scheduled: { label: 'Hearing Scheduled', color: 'bg-purple-500/10 text-purple-600 border-purple-500/20', icon: <Calendar className="h-3 w-3" /> },
  adjourned: { label: 'Adjourned', color: 'bg-orange-500/10 text-orange-600 border-orange-500/20', icon: <AlertCircle className="h-3 w-3" /> },
  resolved: { label: 'Resolved', color: 'bg-green-500/10 text-green-600 border-green-500/20', icon: <CheckCircle2 className="h-3 w-3" /> },
  closed: { label: 'Closed', color: 'bg-muted text-muted-foreground border-muted', icon: <Gavel className="h-3 w-3" /> },
};

const practiceAreaLabels: Record<PracticeArea, string> = {
  criminal: 'Criminal',
  civil: 'Civil',
  family: 'Family',
  corporate: 'Corporate',
  property: 'Property',
  taxation: 'Taxation',
  labor: 'Labor',
  constitutional: 'Constitutional',
  intellectual_property: 'IP',
  immigration: 'Immigration',
};

export default function CaseTracking() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [caseUpdates, setCaseUpdates] = useState<CaseUpdate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [newCase, setNewCase] = useState({
    title: '',
    description: '',
    case_type: '' as PracticeArea | '',
    court_name: '',
    next_hearing_date: '',
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchCases();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCase) {
      fetchCaseUpdates(selectedCase.id);
      
      // Subscribe to realtime updates
      const channel = supabase
        .channel('case-updates')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'case_updates',
            filter: `case_id=eq.${selectedCase.id}`,
          },
          (payload) => {
            setCaseUpdates((prev) => [payload.new as CaseUpdate, ...prev]);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [selectedCase]);

  const fetchCases = async () => {
    try {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCases(data || []);
    } catch (error) {
      console.error('Error fetching cases:', error);
      toast({
        title: 'Error',
        description: 'Failed to load cases',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCaseUpdates = async (caseId: string) => {
    try {
      const { data, error } = await supabase
        .from('case_updates')
        .select('*')
        .eq('case_id', caseId)
        .order('update_date', { ascending: false });

      if (error) throw error;
      setCaseUpdates(data || []);
    } catch (error) {
      console.error('Error fetching case updates:', error);
    }
  };

  const generateCaseNumber = () => {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `CASE/${year}/${random}`;
  };

  const sendCaseUpdateEmail = async (caseTitle: string, updateTitle: string, updateDescription?: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      await supabase.functions.invoke('send-notification-email', {
        body: {
          type: 'case_update',
          userId: user!.id,
          caseTitle,
          updateTitle,
          updateDescription,
        },
      });
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  };

  const handleCreateCase = async () => {
    if (!newCase.title || !newCase.case_type) {
      toast({
        title: 'Missing Fields',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.from('cases').insert({
        user_id: user!.id,
        case_number: generateCaseNumber(),
        title: newCase.title,
        description: newCase.description || null,
        case_type: newCase.case_type as PracticeArea,
        court_name: newCase.court_name || null,
        next_hearing_date: newCase.next_hearing_date || null,
      }).select().single();

      if (error) throw error;

      // Add initial update
      await supabase.from('case_updates').insert({
        case_id: data.id,
        title: 'Case Registered',
        description: `Case "${newCase.title}" has been registered successfully.`,
      });

      // Send email notification
      await sendCaseUpdateEmail(
        newCase.title,
        'Case Registered',
        `Your case "${newCase.title}" has been registered successfully. Case number: ${data.case_number}`
      );

      setCases((prev) => [data, ...prev]);
      setNewCase({ title: '', description: '', case_type: '', court_name: '', next_hearing_date: '' });
      setIsDialogOpen(false);
      toast({
        title: 'Case Created',
        description: `Case ${data.case_number} has been registered.`,
      });
    } catch (error: any) {
      console.error('Error creating case:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create case',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <ScrollReveal animation="fade-up">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Case Tracking</h1>
              <p className="text-muted-foreground mt-1">Monitor your registered cases in real-time</p>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gold hover:bg-gold-dark text-navy">
                <Plus className="h-4 w-4 mr-2" />
                Register New Case
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Register New Case</DialogTitle>
                <DialogDescription>
                  Enter the details of your case to start tracking
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Case Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Property Dispute - Delhi"
                    value={newCase.title}
                    onChange={(e) => setNewCase({ ...newCase, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="case_type">Case Type *</Label>
                  <Select
                    value={newCase.case_type}
                    onValueChange={(value) => setNewCase({ ...newCase, case_type: value as PracticeArea })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select case type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(practiceAreaLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="court_name">Court Name</Label>
                  <Input
                    id="court_name"
                    placeholder="e.g., Delhi High Court"
                    value={newCase.court_name}
                    onChange={(e) => setNewCase({ ...newCase, court_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="next_hearing_date">Next Hearing Date</Label>
                  <Input
                    id="next_hearing_date"
                    type="date"
                    value={newCase.next_hearing_date}
                    onChange={(e) => setNewCase({ ...newCase, next_hearing_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of the case..."
                    value={newCase.description}
                    onChange={(e) => setNewCase({ ...newCase, description: e.target.value })}
                  />
                </div>
                <Button 
                  className="w-full bg-gold hover:bg-gold-dark text-navy"
                  onClick={handleCreateCase}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Registering...
                    </>
                  ) : (
                    'Register Case'
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </ScrollReveal>

        <ScrollReveal animation="fade-up" delay={100}>
        {cases.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No cases registered</h3>
              <p className="text-muted-foreground text-center mb-4">
                Register your first case to start tracking its progress
              </p>
              <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Register Case
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Cases List */}
            <div className="lg:col-span-1 space-y-4">
              <h2 className="font-semibold text-lg">Your Cases</h2>
              <div className="space-y-3">
                {cases.map((caseItem) => (
                  <Card
                    key={caseItem.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedCase?.id === caseItem.id ? 'ring-2 ring-gold' : ''
                    }`}
                    onClick={() => setSelectedCase(caseItem)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{caseItem.title}</p>
                          <p className="text-xs text-muted-foreground">{caseItem.case_number}</p>
                        </div>
                        <Badge className={statusConfig[caseItem.status].color}>
                          {statusConfig[caseItem.status].icon}
                          <span className="ml-1">{statusConfig[caseItem.status].label}</span>
                        </Badge>
                      </div>
                      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Gavel className="h-3 w-3" />
                          {practiceAreaLabels[caseItem.case_type]}
                        </span>
                        {caseItem.next_hearing_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {format(new Date(caseItem.next_hearing_date), 'MMM d, yyyy')}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Case Details */}
            <div className="lg:col-span-2">
              {selectedCase ? (
                <Card>
                  <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div>
                        <CardTitle className="text-xl">{selectedCase.title}</CardTitle>
                        <CardDescription>{selectedCase.case_number}</CardDescription>
                      </div>
                      <Badge className={`self-start ${statusConfig[selectedCase.status].color}`}>
                        {statusConfig[selectedCase.status].icon}
                        <span className="ml-1">{statusConfig[selectedCase.status].label}</span>
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Gavel className="h-5 w-5 text-gold" />
                        <div>
                          <p className="text-xs text-muted-foreground">Case Type</p>
                          <p className="font-medium">{practiceAreaLabels[selectedCase.case_type]}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Building2 className="h-5 w-5 text-gold" />
                        <div>
                          <p className="text-xs text-muted-foreground">Court</p>
                          <p className="font-medium">{selectedCase.court_name || 'Not specified'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Calendar className="h-5 w-5 text-gold" />
                        <div>
                          <p className="text-xs text-muted-foreground">Filing Date</p>
                          <p className="font-medium">{format(new Date(selectedCase.filing_date), 'MMM d, yyyy')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Clock className="h-5 w-5 text-gold" />
                        <div>
                          <p className="text-xs text-muted-foreground">Next Hearing</p>
                          <p className="font-medium">
                            {selectedCase.next_hearing_date 
                              ? format(new Date(selectedCase.next_hearing_date), 'MMM d, yyyy')
                              : 'Not scheduled'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {selectedCase.description && (
                      <div>
                        <h3 className="font-semibold mb-2">Description</h3>
                        <p className="text-muted-foreground">{selectedCase.description}</p>
                      </div>
                    )}

                    <div>
                      <h3 className="font-semibold mb-4">Case Timeline</h3>
                      {caseUpdates.length > 0 ? (
                        <div className="relative pl-6 border-l-2 border-gold/30 space-y-4">
                          {caseUpdates.map((update) => (
                            <div key={update.id} className="relative">
                              <div className="absolute -left-[25px] w-3 h-3 rounded-full bg-gold" />
                              <div className="bg-muted/50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-1">
                                  <p className="font-medium">{update.title}</p>
                                  <span className="text-xs text-muted-foreground">
                                    {format(new Date(update.update_date), 'MMM d, yyyy h:mm a')}
                                  </span>
                                </div>
                                {update.description && (
                                  <p className="text-sm text-muted-foreground">{update.description}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-sm">No updates yet</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="h-full min-h-[400px] flex items-center justify-center">
                  <CardContent className="text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Select a case to view details</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
        </ScrollReveal>
      </div>
    </Layout>
  );
}
