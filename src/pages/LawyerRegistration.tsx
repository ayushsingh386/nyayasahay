import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Scale, X, CheckCircle } from "lucide-react";
import { Constants } from "@/integrations/supabase/types";

const practiceAreas = Constants.public.Enums.practice_area;

export default function LawyerRegistration() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    bar_council_id: "",
    location: "",
    experience_years: "",
    hourly_rate: "",
    bio: "",
  });

  const handleChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleArea = (area: string) => {
    setSelectedAreas(prev =>
      prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to register as a lawyer");
      navigate("/auth");
      return;
    }
    if (selectedAreas.length === 0) {
      toast.error("Please select at least one practice area");
      return;
    }
    if (!form.name || !form.bar_council_id) {
      toast.error("Name and Bar Council ID are required");
      return;
    }

    setLoading(true);
    const { error } = await supabase.from("lawyers").insert({
      name: form.name,
      email: form.email || null,
      phone: form.phone || null,
      bar_council_id: form.bar_council_id,
      location: form.location || null,
      experience_years: parseInt(form.experience_years) || 0,
      hourly_rate: form.hourly_rate ? parseFloat(form.hourly_rate) : null,
      bio: form.bio || null,
      practice_areas: selectedAreas as any,
      registered_by: user.id,
      status: "pending",
    });

    setLoading(false);
    if (error) {
      toast.error("Registration failed: " + error.message);
    } else {
      setSubmitted(true);
      toast.success("Registration submitted! Awaiting admin approval.");
    }
  };

  if (submitted) {
    return (
      <Layout>
        <div className="container max-w-lg mx-auto py-16 px-4">
          <Card className="text-center">
            <CardContent className="pt-10 pb-10 space-y-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
              <h2 className="text-2xl font-bold">Registration Submitted!</h2>
              <p className="text-muted-foreground">
                Your lawyer profile is under review. You will be notified once an admin approves your registration.
              </p>
              <Button onClick={() => navigate("/")} variant="outline">Back to Home</Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container max-w-2xl mx-auto py-10 px-4">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-hero">
              <Scale className="h-7 w-7 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Lawyer Registration</CardTitle>
            <CardDescription>
              Join NyayaSahay as a verified legal professional. Your profile will be reviewed before being listed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" value={form.name} onChange={e => handleChange("name", e.target.value)} required placeholder="Adv. Full Name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bar_council_id">Bar Council ID *</Label>
                  <Input id="bar_council_id" value={form.bar_council_id} onChange={e => handleChange("bar_council_id", e.target.value)} required placeholder="e.g. MH/1234/2020" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={e => handleChange("email", e.target.value)} placeholder="lawyer@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" value={form.phone} onChange={e => handleChange("phone", e.target.value)} placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={form.location} onChange={e => handleChange("location", e.target.value)} placeholder="City, State" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input id="experience" type="number" min="0" value={form.experience_years} onChange={e => handleChange("experience_years", e.target.value)} placeholder="0" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="hourly_rate">Hourly Rate (₹)</Label>
                  <Input id="hourly_rate" type="number" min="0" value={form.hourly_rate} onChange={e => handleChange("hourly_rate", e.target.value)} placeholder="Optional" />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Practice Areas *</Label>
                <div className="flex flex-wrap gap-2">
                  {practiceAreas.map(area => (
                    <Badge
                      key={area}
                      variant={selectedAreas.includes(area) ? "default" : "outline"}
                      className="cursor-pointer capitalize transition-colors"
                      onClick={() => toggleArea(area)}
                    >
                      {area.replace("_", " ")}
                      {selectedAreas.includes(area) && <X className="ml-1 h-3 w-3" />}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio / About</Label>
                <Textarea id="bio" value={form.bio} onChange={e => handleChange("bio", e.target.value)} placeholder="Brief description of your practice..." rows={4} />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Submit Registration"}
              </Button>

              {!user && (
                <p className="text-sm text-center text-muted-foreground">
                  You need to <a href="/auth" className="text-gold underline">sign in</a> before registering.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
