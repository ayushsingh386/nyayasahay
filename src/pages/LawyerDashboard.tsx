import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import {
  Loader2, CalendarDays, Clock, Video, Phone, MapPin,
  CheckCircle2, XCircle, Scale, LayoutDashboard, Users, Star
} from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';

interface DashboardAppointment {
  id: string;
  user_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_type: string;
  notes: string | null;
  created_at: string;
  profiles: {
    display_name: string | null;
    email: string | null;
    avatar_url: string | null;
  } | null;
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  confirmed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  completed: 'bg-green-500/10 text-green-600 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-600 border-red-500/20',
  rejected: 'bg-red-500/10 text-red-600 border-red-500/20',
};

const typeIcons: Record<string, typeof Video> = {
  video: Video,
  phone: Phone,
  in_person: MapPin,
};

export default function LawyerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<DashboardAppointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [lawyerName, setLawyerName] = useState('');
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0, completed: 0 });

  useEffect(() => {
    if (user) fetchLawyerProfile();
  }, [user]);

  const fetchLawyerProfile = async () => {
    const { data: lawyer } = await supabase
      .from('lawyers')
      .select('id, name')
      .eq('registered_by', user!.id)
      .eq('status', 'approved')
      .maybeSingle();

    if (lawyer) {
      setLawyerId(lawyer.id);
      setLawyerName(lawyer.name);
      fetchAppointments(lawyer.id);
    } else {
      setIsLoading(false);
    }
  };

  const fetchAppointments = async (lwId: string) => {
    try {
      // Fetch appointments for this lawyer
      const { data: appts, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('lawyer_id', lwId)
        .order('appointment_date', { ascending: false });

      if (error) throw error;

      // Fetch profiles for all unique user_ids
      const userIds = [...new Set((appts || []).map(a => a.user_id))];
      let profilesMap: Record<string, { display_name: string | null; email: string | null; avatar_url: string | null }> = {};

      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('user_id, display_name, email, avatar_url')
          .in('user_id', userIds);

        (profiles || []).forEach(p => {
          profilesMap[p.user_id] = { display_name: p.display_name, email: p.email, avatar_url: p.avatar_url };
        });
      }

      const enriched = (appts || []).map(a => ({
        ...a,
        profiles: profilesMap[a.user_id] || null,
      }));

      setAppointments(enriched);

      // Compute stats
      const total = enriched.length;
      const pending = enriched.filter(a => a.status === 'pending').length;
      const confirmed = enriched.filter(a => a.status === 'confirmed').length;
      const completed = enriched.filter(a => a.status === 'completed' || (isPast(parseISO(a.appointment_date)) && a.status === 'confirmed')).length;
      setStats({ total, pending, confirmed, completed });
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status })
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: `Failed to ${status} appointment`, variant: 'destructive' });
    } else {
      toast({ title: `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}` });
      if (lawyerId) fetchAppointments(lawyerId);
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <Scale className="h-16 w-16 text-gold mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">Please log in to access your lawyer dashboard.</p>
          <Link to="/auth"><Button className="bg-gold hover:bg-gold-dark text-navy">Log In / Sign Up</Button></Link>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
        </div>
      </Layout>
    );
  }

  if (!lawyerId) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <LayoutDashboard className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold mb-2">Lawyer Dashboard</h2>
          <p className="text-muted-foreground mb-6">
            You need to be a registered and approved lawyer to access this dashboard.
          </p>
          <Link to="/register-lawyer">
            <Button className="bg-gold hover:bg-gold-dark text-navy">Register as Lawyer</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const pending = appointments.filter(a => a.status === 'pending');
  const confirmed = appointments.filter(a => a.status === 'confirmed' && !isPast(parseISO(a.appointment_date)));
  const past = appointments.filter(a =>
    a.status === 'completed' || a.status === 'cancelled' || a.status === 'rejected' ||
    (isPast(parseISO(a.appointment_date)) && a.status !== 'pending')
  );

  const getClientName = (apt: DashboardAppointment) =>
    apt.profiles?.display_name || apt.profiles?.email || 'Client';

  const getClientInitials = (apt: DashboardAppointment) => {
    const name = apt.profiles?.display_name || apt.profiles?.email || 'C';
    return name.slice(0, 2).toUpperCase();
  };

  const renderAppointment = (apt: DashboardAppointment, showActions: 'pending' | 'confirmed' | 'none') => {
    const TypeIcon = typeIcons[apt.consultation_type] || Video;

    return (
      <Card key={apt.id} className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 border-2 border-gold/20 shrink-0">
              <AvatarImage src={apt.profiles?.avatar_url || undefined} />
              <AvatarFallback className="bg-gold/10 text-gold text-sm font-semibold">
                {getClientInitials(apt)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-semibold truncate">{getClientName(apt)}</h3>
                <Badge variant="outline" className={statusStyles[apt.status] || ''}>
                  {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {format(parseISO(apt.appointment_date), 'PPP')}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {apt.start_time.slice(0, 5)} - {apt.end_time.slice(0, 5)}
                </span>
                <span className="flex items-center gap-1">
                  <TypeIcon className="h-3.5 w-3.5" />
                  {apt.consultation_type.replace('_', ' ')}
                </span>
              </div>
              {apt.notes && <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{apt.notes}</p>}
              <div className="flex gap-2 mt-3">
                {showActions === 'pending' && (
                  <>
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={() => updateStatus(apt.id, 'confirmed')}>
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Confirm
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => updateStatus(apt.id, 'rejected')}>
                      <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
                    </Button>
                  </>
                )}
                {showActions === 'confirmed' && (
                  <Button size="sm" className="bg-gold hover:bg-gold-dark text-navy" onClick={() => updateStatus(apt.id, 'completed')}>
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark Completed
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Lawyer Dashboard</h1>
            <p className="text-muted-foreground mt-1">Welcome back, {lawyerName}</p>
          </div>
          <Link to="/profile">
            <Button variant="outline">Manage Availability</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: CalendarDays, color: 'text-foreground' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-600' },
            { label: 'Confirmed', value: stats.confirmed, icon: CheckCircle2, color: 'text-blue-600' },
            { label: 'Completed', value: stats.completed, icon: Star, color: 'text-green-600' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="pending">
          <TabsList className="mb-6">
            <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed ({confirmed.length})</TabsTrigger>
            <TabsTrigger value="past">History ({past.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {pending.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="font-semibold text-lg mb-2">No pending requests</p>
                  <p className="text-muted-foreground">New booking requests will appear here.</p>
                </CardContent>
              </Card>
            ) : pending.map(a => renderAppointment(a, 'pending'))}
          </TabsContent>

          <TabsContent value="confirmed" className="space-y-4">
            {confirmed.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12">
                  <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="font-semibold text-lg mb-2">No upcoming confirmed appointments</p>
                  <p className="text-muted-foreground">Confirm pending requests to see them here.</p>
                </CardContent>
              </Card>
            ) : confirmed.map(a => renderAppointment(a, 'confirmed'))}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {past.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No past appointments yet.</p>
                </CardContent>
              </Card>
            ) : past.map(a => renderAppointment(a, 'none'))}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
