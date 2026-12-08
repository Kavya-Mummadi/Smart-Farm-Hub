
-- Notifications table
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  type text NOT NULL DEFAULT 'reply',
  title text NOT NULL,
  body text NOT NULL,
  post_id uuid REFERENCES public.forum_posts(id) ON DELETE CASCADE,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "System can insert notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (true);

-- Trigger: create notification when a reply is added to a post
CREATE OR REPLACE FUNCTION public.notify_on_reply()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'public'
AS $$
BEGIN
  -- Only notify the post author, not if they reply to their own post
  INSERT INTO public.notifications (user_id, type, title, body, post_id)
  SELECT fp.user_id, 'reply',
    NEW.author_name || ' replied to your post',
    LEFT(NEW.content, 120),
    NEW.post_id
  FROM public.forum_posts fp
  WHERE fp.id = NEW.post_id AND fp.user_id != NEW.user_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_forum_reply_notify
  AFTER INSERT ON public.forum_replies
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_on_reply();

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
