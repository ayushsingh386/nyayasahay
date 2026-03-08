import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { ScrollReveal, StaggerReveal } from '@/hooks/useScrollReveal';
import { 
  Search, 
  Star, 
  MapPin, 
  Briefcase, 
  IndianRupee,
  Award,
  Filter,
  Loader2,
  UserCheck,
  Scale
} from 'lucide-react';

type PracticeArea = 'criminal' | 'civil' | 'family' | 'corporate' | 'property' | 'taxation' | 'labor' | 'constitutional' | 'intellectual_property' | 'immigration';

// Directory view - excludes sensitive contact info (email, phone)
interface LawyerDirectory {
  id: string;
  name: string;
  practice_areas: PracticeArea[];
  experience_years: number;
  bar_council_id: string | null;
  location: string | null;
  bio: string | null;
  rating: number | null;
  cases_handled: number | null;
  hourly_rate: number | null;
  avatar_url: string | null;
  is_available: boolean | null;
}

const practiceAreaLabels: Record<PracticeArea, string> = {
  criminal: 'Criminal Law',
  civil: 'Civil Law',
  family: 'Family Law',
  corporate: 'Corporate Law',
  property: 'Property Law',
  taxation: 'Taxation',
  labor: 'Labor Law',
  constitutional: 'Constitutional Law',
  intellectual_property: 'Intellectual Property',
  immigration: 'Immigration',
};

const practiceAreaColors: Record<PracticeArea, string> = {
  criminal: 'bg-red-500/10 text-red-600 border-red-500/20',
  civil: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  family: 'bg-pink-500/10 text-pink-600 border-pink-500/20',
  corporate: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  property: 'bg-green-500/10 text-green-600 border-green-500/20',
  taxation: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  labor: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  constitutional: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
  intellectual_property: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
  immigration: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
};

export default function FindLawyer() {
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [lawyers, setLawyers] = useState<LawyerDirectory[]>([]);
  const [filteredLawyers, setFilteredLawyers] = useState<LawyerDirectory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLawyer, setSelectedLawyer] = useState<LawyerDirectory | null>(null);
  
  const [filters, setFilters] = useState({
    search: '',
    practiceArea: '',
    location: '',
    minExperience: '',
  });

  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      setIsLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (user) {
      fetchLawyers();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [lawyers, filters]);

  const fetchLawyers = async () => {
    try {
      // Use lawyers_directory view - excludes sensitive contact info (email, phone)
      const { data, error } = await supabase
        .from('lawyers_directory')
        .select('*')
        .eq('is_available', true)
        .order('rating', { ascending: false });

      if (error) throw error;
      setLawyers((data || []) as LawyerDirectory[]);
    } catch (error) {
      console.error('Error fetching lawyers:', error);
      toast({
        title: 'Error',
        description: 'Failed to load lawyers',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let result = [...lawyers];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (l) =>
          l.name.toLowerCase().includes(searchLower) ||
          l.bio?.toLowerCase().includes(searchLower) ||
          l.location?.toLowerCase().includes(searchLower)
      );
    }

    if (filters.practiceArea) {
      result = result.filter((l) =>
        l.practice_areas.includes(filters.practiceArea as PracticeArea)
      );
    }

    if (filters.location) {
      result = result.filter((l) =>
        l.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    if (filters.minExperience) {
      result = result.filter(
        (l) => l.experience_years >= parseInt(filters.minExperience)
      );
    }

    setFilteredLawyers(result);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderStars = (rating: number | null) => {
    const stars = [];
    const ratingValue = rating || 0;
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= ratingValue ? 'fill-gold text-gold' : 'text-muted-foreground'
          }`}
        />
      );
    }
    return stars;
  };

  if (isLoading || authLoading) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-gold" />
        </div>
      </Layout>
    );
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 max-w-lg">
          <Card className="text-center">
            <CardContent className="pt-8 pb-8">
              <Scale className="h-16 w-16 text-gold mx-auto mb-4" />
              <h2 className="text-2xl font-display font-bold mb-2">Authentication Required</h2>
              <p className="text-muted-foreground mb-6">
                Please log in to browse and contact our network of verified lawyers.
              </p>
              <Link to="/auth">
                <Button className="bg-gold hover:bg-gold-dark text-navy">
                  Log In / Sign Up
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <ScrollReveal animation="fade-up">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground">Find a Lawyer</h1>
            <p className="text-muted-foreground mt-1">
              Connect with experienced legal professionals for your case
            </p>
          </div>
        </ScrollReveal>

        {/* Search & Filters */}
        <ScrollReveal animation="fade-up" delay={100}>
          <Card className="mb-8">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, location, or expertise..."
                  className="pl-10"
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Select
                  value={filters.practiceArea}
                  onValueChange={(value) => setFilters({ ...filters, practiceArea: value })}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Practice Area" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Areas</SelectItem>
                    {Object.entries(practiceAreaLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                </Button>
              </div>
            </div>

            {showFilters && (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 mt-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    placeholder="e.g., Mumbai, Delhi"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Minimum Experience (Years)</Label>
                  <Select
                    value={filters.minExperience}
                    onValueChange={(value) => setFilters({ ...filters, minExperience: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any</SelectItem>
                      <SelectItem value="5">5+ years</SelectItem>
                      <SelectItem value="10">10+ years</SelectItem>
                      <SelectItem value="15">15+ years</SelectItem>
                      <SelectItem value="20">20+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    variant="ghost"
                    onClick={() => setFilters({ search: '', practiceArea: '', location: '', minExperience: '' })}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        </ScrollReveal>

        <ScrollReveal animation="fade-up" delay={200}>
          {/* Results Count */}
          <p className="text-sm text-muted-foreground mb-4">
            Showing {filteredLawyers.length} lawyer{filteredLawyers.length !== 1 ? 's' : ''}
          </p>

          {/* Lawyers Grid */}
          {filteredLawyers.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Scale className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="font-semibold text-lg mb-2">No lawyers found</h3>
              <p className="text-muted-foreground text-center">
                Try adjusting your filters to find more results
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLawyers.map((lawyer) => (
              <Card key={lawyer.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16 border-2 border-gold/20">
                      <AvatarImage src={lawyer.avatar_url || undefined} />
                      <AvatarFallback className="bg-gold/10 text-gold font-semibold">
                        {getInitials(lawyer.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{lawyer.name}</CardTitle>
                      <div className="flex items-center gap-1 mt-1">
                        {renderStars(lawyer.rating)}
                        <span className="text-sm text-muted-foreground ml-1">
                          ({lawyer.rating?.toFixed(1)})
                        </span>
                      </div>
                      {lawyer.location && (
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                          <MapPin className="h-3 w-3" />
                          {lawyer.location}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {lawyer.practice_areas.slice(0, 3).map((area) => (
                      <Badge key={area} variant="outline" className={practiceAreaColors[area]}>
                        {practiceAreaLabels[area]}
                      </Badge>
                    ))}
                    {lawyer.practice_areas.length > 3 && (
                      <Badge variant="outline">+{lawyer.practice_areas.length - 3}</Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gold" />
                      <span>{lawyer.experience_years}+ years</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-gold" />
                      <span>{lawyer.cases_handled}+ cases</span>
                    </div>
                  </div>

                  {lawyer.hourly_rate && (
                    <div className="flex items-center gap-1 text-sm font-medium">
                      <IndianRupee className="h-4 w-4" />
                      <span>{lawyer.hourly_rate.toLocaleString()}/hr</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          className="flex-1"
                          onClick={() => setSelectedLawyer(lawyer)}
                        >
                          <UserCheck className="h-4 w-4 mr-2" />
                          View Profile
                        </Button>
                      </DialogTrigger>
                    <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                        <div className="flex items-center gap-4">
                          <Avatar className="h-20 w-20 border-2 border-gold/20">
                            <AvatarImage src={lawyer.avatar_url || undefined} />
                            <AvatarFallback className="bg-gold/10 text-gold font-semibold text-xl">
                              {getInitials(lawyer.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <DialogTitle className="text-xl">{lawyer.name}</DialogTitle>
                            <div className="flex items-center gap-1 mt-1">
                              {renderStars(lawyer.rating)}
                              <span className="text-sm text-muted-foreground ml-1">
                                ({lawyer.rating?.toFixed(1)})
                              </span>
                            </div>
                          </div>
                        </div>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        {lawyer.bio && (
                          <div>
                            <h4 className="font-semibold mb-2">About</h4>
                            <p className="text-sm text-muted-foreground">{lawyer.bio}</p>
                          </div>
                        )}

                        <div>
                          <h4 className="font-semibold mb-2">Practice Areas</h4>
                          <div className="flex flex-wrap gap-2">
                            {lawyer.practice_areas.map((area) => (
                              <Badge key={area} variant="outline" className={practiceAreaColors[area]}>
                                {practiceAreaLabels[area]}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-3 rounded-lg bg-muted/50">
                            <p className="text-xs text-muted-foreground">Experience</p>
                            <p className="font-semibold">{lawyer.experience_years}+ years</p>
                          </div>
                          <div className="p-3 rounded-lg bg-muted/50">
                            <p className="text-xs text-muted-foreground">Cases Handled</p>
                            <p className="font-semibold">{lawyer.cases_handled}+</p>
                          </div>
                          {lawyer.bar_council_id && (
                            <div className="p-3 rounded-lg bg-muted/50">
                              <p className="text-xs text-muted-foreground">Bar Council ID</p>
                              <p className="font-semibold text-sm">{lawyer.bar_council_id}</p>
                            </div>
                          )}
                          {lawyer.hourly_rate && (
                            <div className="p-3 rounded-lg bg-muted/50">
                              <p className="text-xs text-muted-foreground">Hourly Rate</p>
                              <p className="font-semibold">₹{lawyer.hourly_rate.toLocaleString()}</p>
                            </div>
                          )}
                        </div>

                        <div className="pt-4 border-t space-y-2">
                          <h4 className="font-semibold">Location</h4>
                          {lawyer.location && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4" />
                              {lawyer.location}
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            Contact information is available after initiating a case consultation.
                          </p>
                        </div>

                        <Link to={`/book-appointment/${lawyer.id}`} className="block">
                          <Button className="w-full bg-gold hover:bg-gold-dark text-navy">
                            <UserCheck className="h-4 w-4 mr-2" />
                            Book Consultation
                          </Button>
                        </Link>
                      </div>
                    </DialogContent>
                    </Dialog>
                    <Link to={`/book-appointment/${lawyer.id}`} className="flex-1">
                      <Button className="w-full bg-gold hover:bg-gold-dark text-navy">
                        Request Consultation
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        </ScrollReveal>
      </div>
    </Layout>
  );
}
