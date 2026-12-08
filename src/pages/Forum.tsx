import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Leaf, ArrowLeft, Plus, MessageSquare, Heart, Clock, Filter,
  Send, ChevronDown, ChevronUp, User, ImagePlus, X, Loader2, Search,
  ArrowUpDown, TrendingUp, MessagesSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useFarmerProfile } from "@/hooks/useFarmerProfile";
import { useForum, useForumReplies, CATEGORIES, type ForumPost } from "@/hooks/useForum";
import { supabase } from "@/integrations/supabase/client";
import { AspectRatio } from "@/components/ui/aspect-ratio";

const CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  "crop-disease": "Crop Disease",
  "soil-health": "Soil Health",
  weather: "Weather",
  fertilizer: "Fertilizer",
  irrigation: "Irrigation",
  "pest-control": "Pest Control",
  "market-price": "Market Price",
};

const CATEGORY_COLORS: Record<string, string> = {
  general: "bg-muted text-muted-foreground",
  "crop-disease": "bg-destructive/10 text-destructive",
  "soil-health": "bg-primary/10 text-primary",
  weather: "bg-sky/10 text-sky",
  fertilizer: "bg-harvest/10 text-harvest",
  irrigation: "bg-sky/10 text-sky",
  "pest-control": "bg-destructive/10 text-destructive",
  "market-price": "bg-accent/10 text-accent-foreground",
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

// Reply section for a post
function PostReplies({ post }: { post: ForumPost }) {
  const { user } = useAuth();
  const { profile } = useFarmerProfile();
  const { replies, isLoading, addReply } = useForumReplies(post.id);
  const [replyText, setReplyText] = useState("");
  const [replyImage, setReplyImage] = useState<File | null>(null);
  const [replyPreview, setReplyPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const replyFileRef = useRef<HTMLInputElement>(null);

  const handleReplyImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { alert("Image must be under 5MB"); return; }
    setReplyImage(file);
    setReplyPreview(URL.createObjectURL(file));
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !user) return;
    setUploading(true);
    let image_url: string | null = null;
    try {
      if (replyImage) {
        const ext = replyImage.name.split(".").pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("forum-images").upload(path, replyImage);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("forum-images").getPublicUrl(path);
        image_url = urlData.publicUrl;
      }
      addReply.mutate(
        { content: replyText.trim(), author_name: profile?.name || "Farmer", image_url },
        {
          onSuccess: () => {
            setReplyText("");
            setReplyImage(null);
            setReplyPreview(null);
            setUploading(false);
          },
          onError: () => setUploading(false),
        }
      );
    } catch {
      setUploading(false);
    }
  };

  return (
    <div className="mt-4 space-y-3 border-t border-border/50 pt-4">
      {isLoading ? (
        <Skeleton className="h-12 w-full" />
      ) : replies.length === 0 ? (
        <p className="text-sm text-muted-foreground">No replies yet. Be the first to answer!</p>
      ) : (
        replies.map((r) => (
          <div key={r.id} className="flex gap-3 p-3 rounded-lg bg-muted/50">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm text-foreground">{r.author_name || "Farmer"}</span>
                <span className="text-xs text-muted-foreground">{timeAgo(r.created_at)}</span>
              </div>
              <p className="text-sm text-foreground/80 whitespace-pre-wrap">{r.content}</p>
              {r.image_url && (
                <div className="mt-2 rounded-lg overflow-hidden border border-border/50">
                  <img src={r.image_url} alt="Reply attachment" className="w-full max-h-48 object-cover" />
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {/* Reply image preview */}
      {replyPreview && (
        <div className="relative rounded-lg overflow-hidden border border-border/50 max-w-xs">
          <img src={replyPreview} alt="Preview" className="w-full max-h-32 object-cover" />
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6"
            onClick={() => { setReplyImage(null); setReplyPreview(null); }}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      )}

      <div className="flex gap-2">
        <input ref={replyFileRef} type="file" accept="image/*" className="hidden" onChange={handleReplyImage} />
        <Button
          variant="outline"
          size="icon"
          className="flex-shrink-0"
          onClick={() => replyFileRef.current?.click()}
          title="Attach photo"
        >
          <ImagePlus className="w-4 h-4" />
        </Button>
        <Input
          placeholder="Write a reply..."
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSubmitReply()}
          className="flex-1"
        />
        <Button
          size="icon"
          onClick={handleSubmitReply}
          disabled={!replyText.trim() || addReply.isPending || uploading}
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

// Single post card
function PostCard({ post }: { post: ForumPost }) {
  const { user } = useAuth();
  const { toggleLike } = useForum();
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="border-border/50 hover:border-primary/20 transition-colors">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="secondary" className={CATEGORY_COLORS[post.category] || ""}>
                {CATEGORY_LABELS[post.category] || post.category}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeAgo(post.created_at)}
              </span>
            </div>
            <h3 className="font-heading font-semibold text-foreground mb-1">{post.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap">{post.content}</p>
            {post.image_url && (
              <div className="mt-3 rounded-lg overflow-hidden border border-border/50">
                <img src={post.image_url} alt="Post attachment" className="w-full max-h-64 object-cover" />
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              Posted by <span className="font-medium text-foreground/70">{post.author_name || "Farmer"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-4">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-destructive gap-1.5"
            onClick={() => toggleLike.mutate(post.id)}
          >
            <Heart className="w-4 h-4" />
            {post.likes_count}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground gap-1.5"
            onClick={() => setExpanded(!expanded)}
          >
            <MessageSquare className="w-4 h-4" />
            {post.replies_count} {post.replies_count === 1 ? "Reply" : "Replies"}
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </Button>
        </div>

        {expanded && <PostReplies post={post} />}
      </CardContent>
    </Card>
  );
}

export default function Forum() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile } = useFarmerProfile();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "most-liked" | "most-replies">("newest");
  const { posts, isLoading } = useForum(selectedCategory);

  // New post dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState<string>("general");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { createPost } = useForum();

  useEffect(() => {
    if (!authLoading && !user) navigate("/auth");
  }, [user, authLoading, navigate]);

  const filteredPosts = posts
    .filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        (p.author_name || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "most-liked") return b.likes_count - a.likes_count;
      if (sortBy === "most-replies") return b.replies_count - a.replies_count;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleCreate = async () => {
    if (!newTitle.trim() || !newContent.trim() || !user) return;
    setUploading(true);
    let image_url: string | null = null;

    try {
      if (imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("forum-images").upload(path, imageFile);
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("forum-images").getPublicUrl(path);
        image_url = urlData.publicUrl;
      }

      createPost.mutate(
        {
          title: newTitle.trim(),
          content: newContent.trim(),
          category: newCategory,
          author_name: profile?.name || "Farmer",
          image_url,
        },
        {
          onSuccess: () => {
            setDialogOpen(false);
            setNewTitle("");
            setNewContent("");
            setNewCategory("general");
            setImageFile(null);
            setImagePreview(null);
            setUploading(false);
          },
          onError: () => setUploading(false),
        }
      );
    } catch {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full bg-card/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-heading font-bold text-lg text-foreground">Community Forum</span>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  Ask Question
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle>Ask the Community</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-2">
                  <Select value={newCategory} onValueChange={setNewCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {CATEGORY_LABELS[c]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="What's your question?"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                  <Textarea
                    placeholder="Describe your problem or question in detail..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={5}
                  />
                  {/* Image upload */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />
                  {imagePreview ? (
                    <div className="relative rounded-lg overflow-hidden border border-border/50">
                      <img src={imagePreview} alt="Preview" className="w-full max-h-48 object-cover" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-7 w-7"
                        onClick={() => { setImageFile(null); setImagePreview(null); }}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="gap-2"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="w-4 h-4" />
                      Attach Photo
                    </Button>
                  )}
                </div>
                <DialogFooter>
                  <Button onClick={handleCreate} disabled={!newTitle.trim() || !newContent.trim() || createPost.isPending || uploading}>
                    {uploading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Uploading...</> : createPost.isPending ? "Posting..." : "Post Question"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Search bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search posts by title, content, or author..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Sort & Category filter */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
          <div className="flex gap-2 overflow-x-auto flex-1 scrollbar-hide">
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory("all")}
            >
              All
            </Button>
            {CATEGORIES.map((c) => (
              <Button
                key={c}
                variant={selectedCategory === c ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(c)}
                className="whitespace-nowrap"
              >
                {CATEGORY_LABELS[c]}
              </Button>
            ))}
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-[170px] shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Newest</span>
              </SelectItem>
              <SelectItem value="most-liked">
                <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5" /> Most Liked</span>
              </SelectItem>
              <SelectItem value="most-replies">
                <span className="flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> Most Replies</span>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Posts list */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-40 w-full rounded-lg" />
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-12 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading font-semibold text-lg text-foreground mb-2">
                {searchQuery.trim() ? "No matching posts" : "No posts yet"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchQuery.trim() ? "Try a different search term." : "Be the first to start a conversation!"}
              </p>
              {!searchQuery.trim() && (
                <Button onClick={() => setDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Ask a Question
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
