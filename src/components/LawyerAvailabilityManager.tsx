import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { CalendarDays, Plus, Trash2, Loader2, Clock } from 'lucide-react';

interface AvailabilitySlot {
  id: string;
  lawyer_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TIME_OPTIONS = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 8; // 08:00 to 21:30
  const m = i % 2 === 0 ? '00' : '30';
  return `${String(h).padStart(2, '0')}:${m}`;
});

export function LawyerAvailabilityManager() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [lawyerId, setLawyerId] = useState<string | null>(null);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // New slot form
  const [newDay, setNewDay] = useState('1');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('17:00');

  useEffect(() => {
    if (user) fetchLawyerProfile();
  }, [user]);

  const fetchLawyerProfile = async () => {
    try {
      const { data } = await supabase
        .from('lawyers')
        .select('id')
        .eq('registered_by', user!.id)
        .eq('status', 'approved')
        .maybeSingle();

      if (data) {
        setLawyerId(data.id);
        await fetchSlots(data.id);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSlots = async (id: string) => {
    const { data } = await supabase
      .from('lawyer_availability')
      .select('*')
      .eq('lawyer_id', id)
      .order('day_of_week')
      .order('start_time');
    setSlots((data || []) as AvailabilitySlot[]);
  };

  const addSlot = async () => {
    if (!lawyerId) return;
    if (newStart >= newEnd) {
      toast({ title: 'Invalid Time', description: 'End time must be after start time.', variant: 'destructive' });
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase.from('lawyer_availability').insert({
        lawyer_id: lawyerId,
        day_of_week: parseInt(newDay),
        start_time: newStart,
        end_time: newEnd,
        is_active: true,
      });
      if (error) throw error;
      toast({ title: 'Slot Added' });
      await fetchSlots(lawyerId);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const toggleSlot = async (slot: AvailabilitySlot) => {
    const { error } = await supabase
      .from('lawyer_availability')
      .update({ is_active: !slot.is_active })
      .eq('id', slot.id);
    if (!error && lawyerId) fetchSlots(lawyerId);
  };

  const deleteSlot = async (id: string) => {
    const { error } = await supabase.from('lawyer_availability').delete().eq('id', id);
    if (!error && lawyerId) {
      toast({ title: 'Slot Removed' });
      fetchSlots(lawyerId);
    }
  };

  if (isLoading) {
    return (
      <Card className="mb-6">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-gold" />
        </CardContent>
      </Card>
    );
  }

  if (!lawyerId) return null; // Not a registered/approved lawyer

  const groupedSlots = DAYS.map((day, idx) => ({
    day,
    idx,
    slots: slots.filter(s => s.day_of_week === idx),
  })).filter(g => g.slots.length > 0);

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-gold" />
          Availability Calendar
        </CardTitle>
        <CardDescription>
          Set your weekly availability so clients can book consultations with you
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Slot */}
        <div className="p-4 border rounded-lg bg-muted/30 space-y-4">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Time Slot
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-xs">Day</Label>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DAYS.map((d, i) => (
                    <SelectItem key={i} value={String(i)}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Start Time</Label>
              <Select value={newStart} onValueChange={setNewStart}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIME_OPTIONS.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">End Time</Label>
              <Select value={newEnd} onValueChange={setNewEnd}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TIME_OPTIONS.map(t => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={addSlot}
              disabled={saving}
              className="bg-gold hover:bg-gold-dark text-navy"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4 mr-1" />}
              Add
            </Button>
          </div>
        </div>

        {/* Existing Slots */}
        {groupedSlots.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No availability set. Add time slots above so clients can book with you.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedSlots.map(group => (
              <div key={group.idx}>
                <h4 className="text-sm font-semibold text-foreground mb-2">{group.day}</h4>
                <div className="space-y-2">
                  {group.slots.map(slot => (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between p-3 rounded-lg border bg-card"
                    >
                      <div className="flex items-center gap-3">
                        <Badge variant="outline" className={slot.is_active ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-muted text-muted-foreground'}>
                          {slot.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                        <span className="text-sm font-medium">
                          {slot.start_time.slice(0, 5)} — {slot.end_time.slice(0, 5)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={slot.is_active}
                          onCheckedChange={() => toggleSlot(slot)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deleteSlot(slot.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
