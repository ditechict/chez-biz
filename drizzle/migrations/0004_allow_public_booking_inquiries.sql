ALTER TABLE public.booking_requests ALTER COLUMN user_id DROP NOT NULL;

CREATE POLICY "Public create booking inquiries"
ON public.booking_requests
FOR INSERT
TO anon
WITH CHECK (
  user_id IS NULL
  AND status = 'new'
  AND event_date >= CURRENT_DATE
);