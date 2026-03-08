import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, ArrowLeft, Clock, Video, Phone, MapPin, Star, CalendarDays } from 'lucide-react';
import { format, addDays, isBefore, startOfDay } from 'date-fns';

interface LawyerInfo {
  id: string;
  name: string;
  practice_areas: string[];
  experience_years: number;
  location: string | null;
  rating: number | null;
  hourly_rate: number | null;
  avatar_url: string | null;
  bio: string | null;
}

interface AvailabilitySlot {
  day_of_week: number;
  start_time: string;
  end_time: string;
}

const consultationTypes = [
  { value: 'video', label: 'Video Call', icon: Video },
  { value: 'phone', label: 'Phone Call', icon: Phone },
  { value: 'in_person', label: 'In Person', icon: MapPin },
];

export default function BookAppointment() {
  const { lawyerId } = useParams<{ lawyerId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [lawyer, setLawyer] = useState<LawyerInfo | null>(null);
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);
  const [bookedSlots, setBookedSlots] = useState<{ appointment_date: string; start_time: string }[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState('');
  const [consultationType, setConsultationType] = useState('video');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && lawyerId) {
      fetchLawyerAndAvailability();
    }
  }, [user, lawyerId]);

  useEffect(() => {
    if (selectedDate && lawyerId) {
      fetchBookedSlots();
    }
  }, [selectedDate]);

  const fetchLawyerAndAvailability = async () => {
    try {
      const [lawyerRes, availRes] = await Promise.all([
        supabase.from('lawyers_directory').select('*').eq('id', lawyerId).single(),
        supabase.from('lawyer_availability').select('*').eq('lawyer_id', lawyerId).eq('is_active', true),
      ]);

      if (lawyerRes.error) throw lawyerRes.error;
      setLawyer(lawyerRes.data as unknown as LawyerInfo);
      setAvailability((availRes.data || []) as AvailabilitySlot[]);
    } catch (error) {
      console.error(error);
      toast({ title: 'Error', description: 'Failed to load lawyer details', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBookedSlots = async () => {
    if (!selectedDate) return;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const { data } = await supabase
      .from('appointments')
      .select('appointment_date, start_time')
      .eq('lawyer_id', lawyerId)
      .eq('appointment_date', dateStr)
      .in('status', ['pending', 'confirmed']);
    setBookedSlots(data || []);
  };

  const getAvailableTimesForDate = (date: Date): string[] => {
    const dayOfWeek = date.getDay();
    const daySlots = availability.filter(a => a.day_of_week === dayOfWeek);
    const times: string[] = [];

    daySlots.forEach(slot => {
      let [h, m] = slot.start_time.split(':').map(Number);
      const [endH, endM] = slot.end_time.split(':').map(Number);
      while (h < endH || (h === endH && m < endM)) {
        const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
        const isBooked = bookedSlots.some(b => b.start_time?.startsWith(timeStr));
        if (!isBooked) times.push(timeStr);
        m += 30;
        if (m >= 60) { h++; m = 0; }
      }
    });

    return times;
  };

  const isDateAvailable = (date: Date): boolean => {
    if (isBefore(date, startOfDay(new Date()))) return false;
    const dayOfWeek = date.getDay();
    return availability.some(a => a.day_of_week === dayOfWeek);
  };

  const handleSubmit = async () => {
    if (!user || !selectedDate || !selectedTime || !lawyerId) return;

    setIsSubmitting(true);
    try {
      const [h, m] = selectedTime.split(':').map(Number);
      const endM = m + 30;
      const endTime = `${String(endM >= 60 ? h + 1 : h).padStart(2, '0')}:${String(endM % 60).padStart(2, '0')}`;

      const { error } = await supabase.from('appointments').insert({
        user_id: user.id,
        lawyer_id: lawyerId,
        appointment_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: selectedTime,
        end_time: endTime,
        consultation_type: consultationType,
        notes: notes || null,
      });

      if (error) throw error;

      toast({ title: 'Appointment Booked!', description: `Your consultation is scheduled for ${format(selectedDate, 'PPP')} at ${selectedTime}` });
      navigate('/appointments');
    } catch (error: any) {
      console.error(error);
      toast({ title: 'Error', description: error.message || 'Failed to book appointment', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          <p className="text-muted-foreground mb-4">Please log in to book an appointment.</p>
          <Link to="/auth"><Button className="bg-gold hover:bg-gold-dark text-navy">Log In</Button></Link>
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

  if (!lawyer) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <p className="text-muted-foreground">Lawyer not found.</p>
          <Link to="/find-lawyer"><Button variant="outline" className="mt-4">Back to Directory</Button></Link>
        </div>
      </Layout>
    );
  }

  const availableTimes = selectedDate ? getAvailableTimesForDate(selectedDate) : [];

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>

        <h1 className="font-display text-3xl font-bold mb-8">Book Consultation</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Lawyer Summary */}
          <Card className="lg:col-span-1 h-fit">
            <CardHeader className="text-center">
              <Avatar className="h-20 w-20 mx-auto border-2 border-gold/20">
                <AvatarImage src={lawyer.avatar_url || undefined} />
                <AvatarFallback className="bg-gold/10 text-gold font-semibold text-xl">
                  {lawyer.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="mt-3">{lawyer.name}</CardTitle>
              <div className="flex items-center justify-center gap-1">
                <Star className="h-4 w-4 fill-gold text-gold" />
                <span className="text-sm">{lawyer.rating?.toFixed(1) || 'N/A'}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {lawyer.location && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" /> {lawyer.location}
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" /> {lawyer.experience_years}+ years experience
              </div>
              {lawyer.hourly_rate && (
                <p className="font-medium">₹{lawyer.hourly_rate.toLocaleString()}/hr</p>
              )}
              {lawyer.bio && (
                <p className="text-muted-foreground text-xs">{lawyer.bio}</p>
              )}
            </CardContent>
          </Card>

          {/* Booking Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-gold" />
                Select Date & Time
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Consultation Type */}
              <div className="space-y-2">
                <Label>Consultation Type</Label>
                <div className="grid grid-cols-3 gap-3">
                  {consultationTypes.map(ct => {
                    const Icon = ct.icon;
                    return (
                      <Button
                        key={ct.value}
                        variant={consultationType === ct.value ? 'default' : 'outline'}
                        className={consultationType === ct.value ? 'bg-gold hover:bg-gold-dark text-navy' : ''}
                        onClick={() => setConsultationType(ct.value)}
                      >
                        <Icon className="h-4 w-4 mr-2" /> {ct.label}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {/* Calendar */}
              <div className="space-y-2">
                <Label>Select Date</Label>
                {availability.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-4 border rounded-lg">
                    This lawyer has not set their availability yet. Please check back later.
                  </p>
                ) : (
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => { setSelectedDate(date); setSelectedTime(''); }}
                    disabled={(date) => !isDateAvailable(date)}
                    fromDate={new Date()}
                    toDate={addDays(new Date(), 60)}
                    className="rounded-md border pointer-events-auto"
                  />
                )}
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className="space-y-2">
                  <Label>Select Time ({availableTimes.length} slots available)</Label>
                  {availableTimes.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No available slots for this date.</p>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {availableTimes.map(time => (
                        <Button
                          key={time}
                          variant={selectedTime === time ? 'default' : 'outline'}
                          size="sm"
                          className={selectedTime === time ? 'bg-gold hover:bg-gold-dark text-navy' : ''}
                          onClick={() => setSelectedTime(time)}
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  placeholder="Briefly describe your legal matter..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                />
              </div>

              {/* Submit */}
              <Button
                className="w-full bg-gold hover:bg-gold-dark text-navy"
                disabled={!selectedDate || !selectedTime || isSubmitting}
                onClick={handleSubmit}
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Confirm Booking
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
