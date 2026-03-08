import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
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
  Loader2,
  Bell,
  TrendingUp,
  Scale,
  Search,
  ArrowUpRight,
  BarChart3
} from 'lucide-react';
import { format, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';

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
  const [activeTab, setActiveTab] = useState('dashboard');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sendingReminders, setSendingReminders] = useState(false);
  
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

  // Dashboard computed stats
  const stats = useMemo(() => {
    const now = new Date();
    const activeCases = cases.filter(c => !['resolved', 'closed'].includes(c.status));
    const upcomingHearings = cases.filter(c => 
      c.next_hearing_date && isAfter(new Date(c.next_hearing_date), now) &&
      isBefore(new Date(c.next_hearing_date), addDays(now, 30))
    ).sort((a, b) => new Date(a.next_hearing_date!).getTime() - new Date(b.next_hearing_date!).getTime());
    
    const urgentHearings = cases.filter(c =>
      c.next_hearing_date && isAfter(new Date(c.next_hearing_date), now) &&
      isBefore(new Date(c.next_hearing_date), addDays(now, 3))
    );

    const resolvedCount = cases.filter(c => c.status === 'resolved').length;
    const resolutionRate = cases.length > 0 ? Math.round((resolvedCount / cases.length) * 100) : 0;

    const statusBreakdown: Record<string, number> = {};
    cases.forEach(c => {
      statusBreakdown[c.status] = (statusBreakdown[c.status] || 0) + 1;
    });

    return { activeCases, upcomingHearings, urgentHearings, resolvedCount, resolutionRate, statusBreakdown, total: cases.length };
  }, [cases]);

  const filteredCases = useMemo(() => {
    return cases.filter(c => {
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      const matchesSearch = !searchQuery || 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.case_number.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [cases, statusFilter, searchQuery]);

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
      toast({ title: 'Error', description: 'Failed to load cases', variant: 'destructive' });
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
        body: { type: 'case_update', userId: user!.id, caseTitle, updateTitle, updateDescription },
      });
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  };

  const triggerHearingReminders = async () => {
    setSendingReminders(true);
    try {
      const { data, error } = await supabase.functions.invoke('hearing-reminders');
      if (error) throw error;
      toast({
        title: 'Reminders Sent',
        description: `Processed ${data?.count || 0} upcoming hearing reminders.`,
      });
    } catch (error: any) {
      console.error('Failed to trigger reminders:', error);
      toast({ title: 'Error', description: 'Failed to send reminders', variant: 'destructive' });
    } finally {
      setSendingReminders(false);
    }
  };

  const handleCreateCase = async () => {
    if (!newCase.title || !newCase.case_type) {
      toast({ title: 'Missing Fields', description: 'Please fill in all required fields', variant: 'destructive' });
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

      await supabase.from('case_updates').insert({
        case_id: data.id,
        title: 'Case Registered',
        description: `Case "${newCase.title}" has been registered successfully.`,
      });

      await sendCaseUpdateEmail(
        newCase.title,
        'Case Registered',
        `Your case "${newCase.title}" has been registered successfully. Case number: ${data.case_number}`
      );

      setCases((prev) => [data, ...prev]);
      setNewCase({ title: '', description: '', case_type: '', court_name: '', next_hearing_date: '' });
      setIsDialogOpen(false);
      toast({ title: 'Case Created', description: `Case ${data.case_number} has been registered.` });
    } catch (error: any) {
      console.error('Error creating case:', error);
      toast({ title: 'Error', description: error.message || 'Failed to create case', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDaysUntilHearing = (date: string) => {
    const days = differenceInDays(new Date(date), new Date());
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-foreground">Case Dashboard</h1>
              <p className="text-muted-foreground mt-1">Track, manage, and stay updated on all your cases</p>
            </div>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={triggerHearingReminders}
                disabled={sendingReminders}
                className="border-gold/30 text-gold hover:bg-gold/10"
              >
                {sendingReminders ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Bell className="h-4 w-4 mr-2" />}
                Send Reminders
              </Button>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gold hover:bg-gold-dark text-navy">
                    <Plus className="h-4 w-4 mr-2" />
                    New Case
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Register New Case</DialogTitle>
                    <DialogDescription>Enter the details of your case to start tracking</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Case Title *</Label>
                      <Input id="title" placeholder="e.g., Property Dispute - Delhi" value={newCase.title} onChange={(e) => setNewCase({ ...newCase, title: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="case_type">Case Type *</Label>
                      <Select value={newCase.case_type} onValueChange={(value) => setNewCase({ ...newCase, case_type: value as PracticeArea })}>
                        <SelectTrigger><SelectValue placeholder="Select case type" /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(practiceAreaLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>{label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="court_name">Court Name</Label>
                      <Input id="court_name" placeholder="e.g., Delhi High Court" value={newCase.court_name} onChange={(e) => setNewCase({ ...newCase, court_name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="next_hearing_date">Next Hearing Date</Label>
                      <Input id="next_hearing_date" type="date" value={newCase.next_hearing_date} onChange={(e) => setNewCase({ ...newCase, next_hearing_date: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" placeholder="Brief description of the case..." value={newCase.description} onChange={(e) => setNewCase({ ...newCase, description: e.target.value })} />
                    </div>
                    <Button className="w-full bg-gold hover:bg-gold-dark text-navy" onClick={handleCreateCase} disabled={isSubmitting}>
                      {isSubmitting ? (<><Loader2 className="h-4 w-4 animate-spin mr-2" />Registering...</>) : 'Register Case'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </ScrollReveal>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold">
              <BarChart3 className="h-4 w-4 mr-2" />Overview
            </TabsTrigger>
            <TabsTrigger value="cases" className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold">
              <Scale className="h-4 w-4 mr-2" />All Cases
            </TabsTrigger>
            <TabsTrigger value="hearings" className="data-[state=active]:bg-gold/20 data-[state=active]:text-gold">
              <Calendar className="h-4 w-4 mr-2" />Upcoming Hearings
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Overview */}
          <TabsContent value="dashboard" className="space-y-6">
            <ScrollReveal animation="fade-up">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Total Cases</p>
                        <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-gold/10 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-gold" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Active Cases</p>
                        <p className="text-2xl font-bold text-foreground">{stats.activeCases.length}</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-blue-500" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Urgent Hearings</p>
                        <p className="text-2xl font-bold text-foreground">{stats.urgentHearings.length}</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <AlertCircle className="h-5 w-5 text-destructive" />
                      </div>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">Within 3 days</p>
                  </CardContent>
                </Card>
                <Card className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium">Resolution Rate</p>
                        <p className="text-2xl font-bold text-foreground">{stats.resolutionRate}%</p>
                      </div>
                      <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      </div>
                    </div>
                    <Progress value={stats.resolutionRate} className="mt-2 h-1.5" />
                  </CardContent>
                </Card>
              </div>
            </ScrollReveal>

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Upcoming Hearings Widget */}
              <ScrollReveal animation="fade-up" delay={100}>
                <Card className="border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Upcoming Hearings</CardTitle>
                      <Badge variant="outline" className="text-gold border-gold/30">{stats.upcomingHearings.length}</Badge>
                    </div>
                    <CardDescription>Next 30 days</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats.upcomingHearings.length > 0 ? (
                      <div className="space-y-3">
                        {stats.upcomingHearings.slice(0, 5).map((c) => {
                          const daysLeft = differenceInDays(new Date(c.next_hearing_date!), new Date());
                          const isUrgent = daysLeft <= 3;
                          return (
                            <div
                              key={c.id}
                              className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                                isUrgent ? 'bg-destructive/5 border border-destructive/20' : 'bg-muted/50 hover:bg-muted'
                              }`}
                              onClick={() => { setSelectedCase(c); setActiveTab('cases'); }}
                            >
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{c.title}</p>
                                <p className="text-xs text-muted-foreground">{c.court_name || c.case_number}</p>
                              </div>
                              <div className="text-right shrink-0 ml-3">
                                <p className={`text-sm font-semibold ${isUrgent ? 'text-destructive' : 'text-gold'}`}>
                                  {getDaysUntilHearing(c.next_hearing_date!)}
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                  {format(new Date(c.next_hearing_date!), 'MMM d')}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No upcoming hearings</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </ScrollReveal>

              {/* Status Breakdown */}
              <ScrollReveal animation="fade-up" delay={200}>
                <Card className="border-border/50">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Case Status Breakdown</CardTitle>
                    <CardDescription>Distribution of your cases</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {stats.total > 0 ? (
                      <div className="space-y-3">
                        {Object.entries(statusConfig).map(([status, config]) => {
                          const count = stats.statusBreakdown[status] || 0;
                          const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                          if (count === 0) return null;
                          return (
                            <div key={status} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <Badge className={`${config.color} text-xs`}>
                                    {config.icon}
                                    <span className="ml-1">{config.label}</span>
                                  </Badge>
                                </div>
                                <span className="text-muted-foreground font-medium">{count} ({percentage}%)</span>
                              </div>
                              <Progress value={percentage} className="h-1.5" />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No cases to display</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </ScrollReveal>
            </div>

            {/* Recent Cases Quick View */}
            {cases.length > 0 && (
              <ScrollReveal animation="fade-up" delay={300}>
                <Card className="border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Recent Cases</CardTitle>
                      <Button variant="ghost" size="sm" className="text-gold" onClick={() => setActiveTab('cases')}>
                        View All <ArrowUpRight className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {cases.slice(0, 5).map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                          onClick={() => { setSelectedCase(c); setActiveTab('cases'); }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Gavel className="h-4 w-4 text-gold shrink-0" />
                            <div className="min-w-0">
                              <p className="font-medium text-sm truncate">{c.title}</p>
                              <p className="text-xs text-muted-foreground">{c.case_number} · {practiceAreaLabels[c.case_type]}</p>
                            </div>
                          </div>
                          <Badge className={`${statusConfig[c.status].color} shrink-0`}>
                            {statusConfig[c.status].icon}
                            <span className="ml-1">{statusConfig[c.status].label}</span>
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </ScrollReveal>
            )}
          </TabsContent>

          {/* All Cases Tab */}
          <TabsContent value="cases" className="space-y-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title or case number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(statusConfig).map(([value, config]) => (
                    <SelectItem key={value} value={value}>{config.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {filteredCases.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="font-semibold text-lg mb-2">
                    {cases.length === 0 ? 'No cases registered' : 'No matching cases'}
                  </h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {cases.length === 0 
                      ? 'Register your first case to start tracking its progress' 
                      : 'Try adjusting your filters'}
                  </p>
                  {cases.length === 0 && (
                    <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                      <Plus className="h-4 w-4 mr-2" />Register Case
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Cases List */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-lg">Your Cases</h2>
                    <span className="text-xs text-muted-foreground">{filteredCases.length} cases</span>
                  </div>
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {filteredCases.map((caseItem) => (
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
          </TabsContent>

          {/* Upcoming Hearings Tab */}
          <TabsContent value="hearings" className="space-y-6">
            <ScrollReveal animation="fade-up">
              {stats.upcomingHearings.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="font-semibold text-lg mb-2">No upcoming hearings</h3>
                    <p className="text-muted-foreground text-center">
                      All clear! No hearings scheduled in the next 30 days.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {stats.upcomingHearings.map((c) => {
                    const daysLeft = differenceInDays(new Date(c.next_hearing_date!), new Date());
                    const isUrgent = daysLeft <= 3;
                    return (
                      <Card
                        key={c.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          isUrgent ? 'border-destructive/30' : 'border-border/50'
                        }`}
                        onClick={() => { setSelectedCase(c); setActiveTab('cases'); }}
                      >
                        <CardContent className="p-5">
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <div className={`h-12 w-12 rounded-lg flex items-center justify-center shrink-0 ${
                                isUrgent ? 'bg-destructive/10' : 'bg-gold/10'
                              }`}>
                                <Calendar className={`h-6 w-6 ${isUrgent ? 'text-destructive' : 'text-gold'}`} />
                              </div>
                              <div>
                                <h3 className="font-semibold">{c.title}</h3>
                                <p className="text-sm text-muted-foreground">{c.case_number}</p>
                                <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                                  {c.court_name && (
                                    <span className="flex items-center gap-1">
                                      <Building2 className="h-3 w-3" />{c.court_name}
                                    </span>
                                  )}
                                  <Badge className={statusConfig[c.status].color}>
                                    {statusConfig[c.status].label}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className={`text-lg font-bold ${isUrgent ? 'text-destructive' : 'text-gold'}`}>
                                {getDaysUntilHearing(c.next_hearing_date!)}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {format(new Date(c.next_hearing_date!), 'EEEE, MMM d, yyyy')}
                              </p>
                              {isUrgent && (
                                <Badge variant="destructive" className="mt-1 text-xs">
                                  <AlertCircle className="h-3 w-3 mr-1" />Urgent
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollReveal>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
