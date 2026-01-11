-- Add defensive validation to handle_new_user() function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public 
AS $$
BEGIN
  -- Validate user_id is not null
  IF new.id IS NULL THEN
    RAISE EXCEPTION 'user_id cannot be null';
  END IF;
  
  -- Skip if profile already exists (idempotent)
  IF EXISTS (SELECT 1 FROM public.profiles WHERE user_id = new.id) THEN
    RETURN new;
  END IF;
  
  -- Insert the new profile
  INSERT INTO public.profiles (user_id, email)
  VALUES (new.id, new.email);
  
  RETURN new;
EXCEPTION
  WHEN OTHERS THEN
    -- Log warning but don't fail user creation
    RAISE WARNING 'Failed to create profile for user %: %', new.id, SQLERRM;
    RETURN new;
END;
$$;

-- Add defensive validation to notify_case_update() function
CREATE OR REPLACE FUNCTION public.notify_case_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  case_record RECORD;
BEGIN
  -- Validate case_id is not null
  IF NEW.case_id IS NULL THEN
    RAISE WARNING 'case_id is null, skipping notification';
    RETURN NEW;
  END IF;
  
  -- Get the case details with validation
  SELECT title, user_id INTO case_record 
  FROM public.cases 
  WHERE id = NEW.case_id;
  
  -- Validate case exists and has an owner
  IF NOT FOUND OR case_record.user_id IS NULL THEN
    RAISE WARNING 'Case % not found or has no user_id', NEW.case_id;
    RETURN NEW;
  END IF;
  
  -- Insert notification with COALESCE for safety
  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (
    case_record.user_id,
    'case_update',
    'Case Update: ' || COALESCE(case_record.title, 'Unknown Case'),
    COALESCE(NEW.title, 'Update') || COALESCE(': ' || NEW.description, ''),
    '/cases'
  );
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log warning but don't fail the case update
    RAISE WARNING 'Failed to create notification: %', SQLERRM;
    RETURN NEW;
END;
$$;