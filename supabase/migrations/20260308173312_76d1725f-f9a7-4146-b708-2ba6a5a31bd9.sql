
-- Appointments table
CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  lawyer_id uuid REFERENCES public.lawyers(id) ON DELETE CASCADE NOT NULL,
  appointment_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  consultation_type text NOT NULL DEFAULT 'video',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own appointments" ON public.appointments FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own appointments" ON public.appointments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own appointments" ON public.appointments FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Lawyers can view their appointments" ON public.appointments FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.lawyers WHERE lawyers.id = appointments.lawyer_id AND lawyers.registered_by = auth.uid())
);
CREATE POLICY "Lawyers can update their appointments" ON public.appointments FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM public.lawyers WHERE lawyers.id = appointments.lawyer_id AND lawyers.registered_by = auth.uid())
);

CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Lawyer availability table
CREATE TABLE public.lawyer_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid REFERENCES public.lawyers(id) ON DELETE CASCADE NOT NULL,
  day_of_week integer NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  is_active boolean NOT NULL DEFAULT true
);

ALTER TABLE public.lawyer_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view availability" ON public.lawyer_availability FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lawyers can manage their own availability" ON public.lawyer_availability FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.lawyers WHERE lawyers.id = lawyer_availability.lawyer_id AND lawyers.registered_by = auth.uid())
);
CREATE POLICY "Lawyers can update their own availability" ON public.lawyer_availability FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM public.lawyers WHERE lawyers.id = lawyer_availability.lawyer_id AND lawyers.registered_by = auth.uid())
);
CREATE POLICY "Lawyers can delete their own availability" ON public.lawyer_availability FOR DELETE TO authenticated USING (
  EXISTS (SELECT 1 FROM public.lawyers WHERE lawyers.id = lawyer_availability.lawyer_id AND lawyers.registered_by = auth.uid())
);

-- Lawyer reviews table
CREATE TABLE public.lawyer_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lawyer_id uuid REFERENCES public.lawyers(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  appointment_id uuid REFERENCES public.appointments(id) ON DELETE SET NULL,
  rating integer NOT NULL,
  review_text text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (lawyer_id, user_id)
);

ALTER TABLE public.lawyer_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone authenticated can view reviews" ON public.lawyer_reviews FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can create their own reviews" ON public.lawyer_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own reviews" ON public.lawyer_reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Validation trigger for rating (1-5)
CREATE OR REPLACE FUNCTION public.validate_review_rating()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.rating < 1 OR NEW.rating > 5 THEN
    RAISE EXCEPTION 'Rating must be between 1 and 5';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_review_rating_trigger BEFORE INSERT OR UPDATE ON public.lawyer_reviews FOR EACH ROW EXECUTE FUNCTION public.validate_review_rating();

-- Auto-update lawyer rating trigger
CREATE OR REPLACE FUNCTION public.update_lawyer_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE public.lawyers
  SET rating = (
    SELECT COALESCE(AVG(rating), 0)
    FROM public.lawyer_reviews
    WHERE lawyer_id = COALESCE(NEW.lawyer_id, OLD.lawyer_id)
  )
  WHERE id = COALESCE(NEW.lawyer_id, OLD.lawyer_id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_lawyer_rating_trigger AFTER INSERT OR UPDATE OR DELETE ON public.lawyer_reviews FOR EACH ROW EXECUTE FUNCTION public.update_lawyer_rating();
