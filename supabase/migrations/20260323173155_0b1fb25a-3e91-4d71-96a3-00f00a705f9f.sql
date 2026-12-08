
-- Replace the permissive insert policy with a restrictive one
DROP POLICY "System can insert notifications" ON public.notifications;

-- Users should not insert notifications directly; the trigger handles it
-- But we need an insert policy for the SECURITY DEFINER function context
-- Since the trigger is SECURITY DEFINER, it bypasses RLS. So no INSERT policy needed.
