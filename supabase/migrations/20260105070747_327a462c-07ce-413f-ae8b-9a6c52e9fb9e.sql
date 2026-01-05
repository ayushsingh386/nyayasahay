-- Create enum for case status
CREATE TYPE public.case_status AS ENUM ('pending', 'in_progress', 'hearing_scheduled', 'adjourned', 'resolved', 'closed');

-- Create enum for legal practice areas
CREATE TYPE public.practice_area AS ENUM ('criminal', 'civil', 'family', 'corporate', 'property', 'taxation', 'labor', 'constitutional', 'intellectual_property', 'immigration');

-- Create lawyers table
CREATE TABLE public.lawyers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  practice_areas practice_area[] NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 0,
  bar_council_id TEXT,
  location TEXT,
  bio TEXT,
  rating NUMERIC(2,1) DEFAULT 0,
  cases_handled INTEGER DEFAULT 0,
  hourly_rate NUMERIC(10,2),
  avatar_url TEXT,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create cases table
CREATE TABLE public.cases (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  lawyer_id UUID REFERENCES public.lawyers(id),
  case_number TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  case_type practice_area NOT NULL,
  status case_status NOT NULL DEFAULT 'pending',
  court_name TEXT,
  next_hearing_date DATE,
  filing_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create case updates table for tracking timeline
CREATE TABLE public.case_updates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  update_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lawyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_updates ENABLE ROW LEVEL SECURITY;

-- Lawyers are publicly viewable
CREATE POLICY "Anyone can view lawyers" ON public.lawyers FOR SELECT USING (true);

-- Cases policies
CREATE POLICY "Users can view their own cases" ON public.cases FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own cases" ON public.cases FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cases" ON public.cases FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own cases" ON public.cases FOR DELETE USING (auth.uid() = user_id);

-- Case updates policies
CREATE POLICY "Users can view updates for their cases" ON public.case_updates FOR SELECT 
  USING (EXISTS (SELECT 1 FROM public.cases WHERE cases.id = case_updates.case_id AND cases.user_id = auth.uid()));
CREATE POLICY "Users can create updates for their cases" ON public.case_updates FOR INSERT 
  WITH CHECK (EXISTS (SELECT 1 FROM public.cases WHERE cases.id = case_updates.case_id AND cases.user_id = auth.uid()));

-- Add triggers for updated_at
CREATE TRIGGER update_lawyers_updated_at BEFORE UPDATE ON public.lawyers 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON public.cases 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample lawyers
INSERT INTO public.lawyers (name, email, phone, practice_areas, experience_years, bar_council_id, location, bio, rating, cases_handled, hourly_rate, is_available) VALUES
('Adv. Priya Sharma', 'priya.sharma@legalfirm.com', '+91-9876543210', ARRAY['criminal', 'civil']::practice_area[], 15, 'DL/1234/2010', 'New Delhi', 'Senior advocate specializing in criminal defense and civil litigation with over 15 years of experience in Delhi High Court.', 4.8, 450, 5000.00, true),
('Adv. Rajesh Kumar', 'rajesh.k@lawchambers.com', '+91-9876543211', ARRAY['corporate', 'taxation']::practice_area[], 12, 'MH/5678/2012', 'Mumbai', 'Corporate law expert with extensive experience in M&A, taxation, and business compliance matters.', 4.6, 320, 7500.00, true),
('Adv. Sunita Verma', 'sunita.v@familylaw.in', '+91-9876543212', ARRAY['family', 'civil']::practice_area[], 10, 'KA/9012/2014', 'Bangalore', 'Compassionate family law practitioner handling divorce, custody, and matrimonial disputes.', 4.9, 280, 4000.00, true),
('Adv. Mohammed Hussain', 'mh.advocate@legal.com', '+91-9876543213', ARRAY['property', 'civil']::practice_area[], 20, 'TN/3456/2004', 'Chennai', 'Expert in property law, land disputes, and real estate transactions with Supreme Court practice.', 4.7, 520, 6000.00, true),
('Adv. Kavitha Nair', 'kavitha.n@iplawyers.com', '+91-9876543214', ARRAY['intellectual_property', 'corporate']::practice_area[], 8, 'KL/7890/2016', 'Kochi', 'Specialized in intellectual property rights, patents, trademarks, and technology law.', 4.5, 150, 8000.00, true),
('Adv. Amit Patel', 'amit.patel@laborlaw.in', '+91-9876543215', ARRAY['labor', 'civil']::practice_area[], 14, 'GJ/2345/2010', 'Ahmedabad', 'Labor law specialist representing both employers and employees in industrial disputes.', 4.4, 380, 3500.00, true);

-- Enable realtime for case_updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.case_updates;