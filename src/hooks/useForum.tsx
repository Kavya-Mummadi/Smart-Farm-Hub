import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface ForumPost {
  id: string;
  user_id: string;
  author_name: string;
  title: string;
  content: string;
  category: string;
  image_url: string | null;
  likes_count: number;
  replies_count: number;
  created_at: string;
}

export interface ForumReply {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  content: string;
  image_url: string | null;
  created_at: string;
}

const CATEGORIES = [
  "general",
  "crop-disease",
  "soil-health",
  "weather",
  "fertilizer",
  "irrigation",
  "pest-control",
  "market-price",
] as const;

export type ForumCategory = (typeof CATEGORIES)[number];
export { CATEGORIES };

export function useForum(category?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const postsQuery = useQuery({
    queryKey: ["forum-posts", category],
    queryFn: async () => {
      let q = supabase
        .from("forum_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (category && category !== "all") q = q.eq("category", category);
      const { data, error } = await q;
      if (error) throw error;
      return data as ForumPost[];
    },
  });

  // Realtime subscription for posts
  useEffect(() => {
    const channel = supabase
      .channel("forum-posts-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "forum_posts" },
        () => {
          qc.invalidateQueries({ queryKey: ["forum-posts"] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);

  const createPost = useMutation({
    mutationFn: async (post: { title: string; content: string; category: string; author_name: string; image_url?: string | null }) => {
      const { error } = await supabase.from("forum_posts").insert({
        ...post,
        user_id: user!.id,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["forum-posts"] });
      toast({ title: "Post created!", description: "Your question has been posted." });
    },
    onError: () => toast({ title: "Error", description: "Failed to create post.", variant: "destructive" }),
  });

  const toggleLike = useMutation({
    mutationFn: async (postId: string) => {
      const { data: existing } = await supabase
        .from("forum_likes")
        .select("id")
        .eq("post_id", postId)
        .eq("user_id", user!.id)
        .maybeSingle();
      if (existing) {
        await supabase.from("forum_likes").delete().eq("id", existing.id);
      } else {
        await supabase.from("forum_likes").insert({ post_id: postId, user_id: user!.id });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["forum-posts"] }),
  });

  return { posts: postsQuery.data ?? [], isLoading: postsQuery.isLoading, createPost, toggleLike };
}

export function useForumReplies(postId: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const repliesQuery = useQuery({
    queryKey: ["forum-replies", postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("forum_replies")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as ForumReply[];
    },
    enabled: !!postId,
  });

  // Realtime subscription for replies on this post
  useEffect(() => {
    if (!postId) return;
    const channel = supabase
      .channel(`forum-replies-${postId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "forum_replies", filter: `post_id=eq.${postId}` },
        () => {
          qc.invalidateQueries({ queryKey: ["forum-replies", postId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, qc]);

  const addReply = useMutation({
    mutationFn: async (p: { content: string; author_name: string; image_url?: string | null }) => {
      const { error } = await supabase.from("forum_replies").insert({
        post_id: postId,
        user_id: user!.id,
        author_name: p.author_name,
        content: p.content,
        image_url: p.image_url || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["forum-replies", postId] });
      qc.invalidateQueries({ queryKey: ["forum-posts"] });
    },
    onError: () => toast({ title: "Error", description: "Failed to add reply.", variant: "destructive" }),
  });

  return { replies: repliesQuery.data ?? [], isLoading: repliesQuery.isLoading, addReply };
}
