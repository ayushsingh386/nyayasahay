-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('case_update', 'news_alert', 'lawyer_message', 'system')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
ON public.notifications FOR DELETE
USING (auth.uid() = user_id);

-- System can insert notifications for any user
CREATE POLICY "System can create notifications"
ON public.notifications FOR INSERT
WITH CHECK (true);

-- Create news subscriptions table
CREATE TABLE public.news_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  categories TEXT[] NOT NULL DEFAULT ARRAY['supreme_court', 'high_court', 'legislation', 'policy', 'general'],
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS
ALTER TABLE public.news_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can manage their subscriptions"
ON public.news_subscriptions FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Create function to notify on case updates
CREATE OR REPLACE FUNCTION public.notify_case_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  case_record RECORD;
BEGIN
  -- Get the case details
  SELECT title, user_id INTO case_record FROM public.cases WHERE id = NEW.case_id;
  
  -- Insert notification for the case owner
  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (
    case_record.user_id,
    'case_update',
    'Case Update: ' || case_record.title,
    NEW.title || COALESCE(': ' || NEW.description, ''),
    '/cases'
  );
  
  RETURN NEW;
END;
$$;

-- Create trigger for case updates
CREATE TRIGGER on_case_update_created
AFTER INSERT ON public.case_updates
FOR EACH ROW
EXECUTE FUNCTION public.notify_case_update();