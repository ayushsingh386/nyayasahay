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
import { LawyerReviewDialog } from '@/components/LawyerReviewDialog';
import { Loader2, CalendarDays, Clock, Video, Phone, MapPin, XCircle, Star, Scale } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';

interface Appointment {
  id: string;
  lawyer_id: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: string;
  consultation_type: string;
  notes: string | null;
  created_at: string;
  lawyers: {
    name: string;
    avatar_url: string | null;
    location: string | null;
  };
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  confirmed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  completed: 'bg-green-500/10 text-green-600 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-600 border-red-500/20',
};

const typeIcons: Record<string, typeof Video> = {
  video: Video,
  phone: Phone,
  in_person: MapPin,
};

export default function MyAppointments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reviewAppointment, setReviewAppointment] = useState<Appointment | null>(null);
  const [reviewedLawyers, setReviewedLawyers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      fetchAppointments();
      fetchReviewed();
    }
  }, [user]);

  const fetchAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, lawyers(name, avatar_url, location)')
        .eq('user_id', user!.id)
        .order('appointment_date', { ascending: false });

      if (error) throw error;
      setAppointments((data || []) as unknown as Appointment[]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchReviewed = async () => {
    const { data } = await supabase
      .from('lawyer_reviews')
      .select('lawyer_id')
      .eq('user_id', user!.id);
    setReviewedLawyers(new Set((data || []).map(r => r.lawyer_id)));
  };

  const cancelAppointment = async (id: string) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to cancel', variant: 'destructive' });
    } else {
      toast({ title: 'Appointment Cancelled' });
      fetchAppointments();
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <Scale className="h-16 w-16 text-gold mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold mb-2">Authentication Required</h2>
          <p className="text-muted-foreground mb-6">Please log in to view your appointments.</p>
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

  const upcoming = appointments.filter(a => !isPast(parseISO(a.appointment_date)) && a.status !== 'cancelled' && a.status !== 'completed');
  const past = appointments.filter(a => isPast(parseISO(a.appointment_date)) || a.status === 'completed' || a.status === 'cancelled');

  const renderAppointment = (apt: Appointment, showActions = true) => {
    const TypeIcon = typeIcons[apt.consultation_type] || Video;
    const isCompleted = apt.status === 'completed' || (isPast(parseISO(apt.appointment_date)) && apt.status !== 'cancelled');
    const canReview = isCompleted && !reviewedLawyers.has(apt.lawyer_id);
    const canCancel = showActions && (apt.status === 'pending' || apt.status === 'confirmed');

    return (
      <Card key={apt.id} className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 border-2 border-gold/20 shrink-0">
              <AvatarImage src={apt.lawyers?.avatar_url || undefined} />
              <AvatarFallback className="bg-gold/10 text-gold text-sm font-semibold">
                {apt.lawyers?.name?.slice(0, 2).toUpperCase() || '??'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <h3 className="font-semibold truncate">{apt.lawyers?.name || 'Unknown Lawyer'}</h3>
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
                {canCancel && (
                  <Button variant="outline" size="sm" onClick={() => cancelAppointment(apt.id)}>
                    <XCircle className="h-3.5 w-3.5 mr-1" /> Cancel
                  </Button>
                )}
                {canReview && (
                  <Button size="sm" className="bg-gold hover:bg-gold-dark text-navy" onClick={() => setReviewAppointment(apt)}>
                    <Star className="h-3.5 w-3.5 mr-1" /> Leave Review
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
            <h1 className="font-display text-3xl font-bold">My Appointments</h1>
            <p className="text-muted-foreground mt-1">Manage your legal consultations</p>
          </div>
          <Link to="/find-lawyer">
            <Button className="bg-gold hover:bg-gold-dark text-navy">Book New</Button>
          </Link>
        </div>

        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {upcoming.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12">
                  <CalendarDays className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="font-semibold text-lg mb-2">No upcoming appointments</p>
                  <p className="text-muted-foreground mb-4">Book a consultation with a lawyer to get started.</p>
                  <Link to="/find-lawyer">
                    <Button className="bg-gold hover:bg-gold-dark text-navy">Find a Lawyer</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : upcoming.map(a => renderAppointment(a, true))}
          </TabsContent>

          <TabsContent value="past" className="space-y-4">
            {past.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center py-12">
                  <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No past appointments yet.</p>
                </CardContent>
              </Card>
            ) : past.map(a => renderAppointment(a, false))}
          </TabsContent>
        </Tabs>

        {reviewAppointment && (
          <LawyerReviewDialog
            open={!!reviewAppointment}
            onOpenChange={(open) => { if (!open) setReviewAppointment(null); }}
            lawyerId={reviewAppointment.lawyer_id}
            lawyerName={reviewAppointment.lawyers?.name || 'Lawyer'}
            appointmentId={reviewAppointment.id}
            onReviewSubmitted={() => { fetchReviewed(); setReviewAppointment(null); }}
          />
        )}
      </div>
    </Layout>
  );
}
