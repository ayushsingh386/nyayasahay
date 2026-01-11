-- Create rate limiting table for edge functions
CREATE TABLE public.rate_limits (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL,
    function_name text NOT NULL,
    request_count integer NOT NULL DEFAULT 1,
    window_start timestamp with time zone NOT NULL DEFAULT now(),
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    UNIQUE(user_id, function_name)
);

-- Enable RLS
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- Only allow the service role to access this table (edge functions use service role)
-- Users should not be able to modify their own rate limits
CREATE POLICY "Service role only" ON public.rate_limits
    FOR ALL
    USING (false)
    WITH CHECK (false);

-- Create function to check and update rate limit
-- Returns true if request is allowed, false if rate limited
CREATE OR REPLACE FUNCTION public.check_rate_limit(
    p_user_id uuid,
    p_function_name text,
    p_max_requests integer DEFAULT 10,
    p_window_minutes integer DEFAULT 60
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_window_start timestamp with time zone;
    v_request_count integer;
    v_now timestamp with time zone := now();
BEGIN
    -- Validate inputs
    IF p_user_id IS NULL OR p_function_name IS NULL THEN
        RETURN false;
    END IF;
    
    -- Get current rate limit record
    SELECT window_start, request_count 
    INTO v_window_start, v_request_count
    FROM public.rate_limits
    WHERE user_id = p_user_id AND function_name = p_function_name;
    
    -- If no record exists, create one and allow
    IF NOT FOUND THEN
        INSERT INTO public.rate_limits (user_id, function_name, request_count, window_start)
        VALUES (p_user_id, p_function_name, 1, v_now);
        RETURN true;
    END IF;
    
    -- If window has expired, reset the counter
    IF v_now > v_window_start + (p_window_minutes || ' minutes')::interval THEN
        UPDATE public.rate_limits
        SET request_count = 1, window_start = v_now
        WHERE user_id = p_user_id AND function_name = p_function_name;
        RETURN true;
    END IF;
    
    -- If within window and under limit, increment and allow
    IF v_request_count < p_max_requests THEN
        UPDATE public.rate_limits
        SET request_count = request_count + 1
        WHERE user_id = p_user_id AND function_name = p_function_name;
        RETURN true;
    END IF;
    
    -- Rate limited
    RETURN false;
END;
$$;

-- Add index for faster lookups
CREATE INDEX idx_rate_limits_user_function ON public.rate_limits(user_id, function_name);

-- Add comment
COMMENT ON FUNCTION public.check_rate_limit IS 'Checks if a user is within rate limits for a given function. Returns true if allowed, false if rate limited.';
