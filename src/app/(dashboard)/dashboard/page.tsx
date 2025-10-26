"use client";

import { trpc } from "@/lib/trpc";
import { useState, useMemo } from "react";
import { useUI } from "@/store/ui";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ImageUpload } from "@/components/ui/image-upload";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Settings, Eye, EyeOff, Pencil, Trash2, Plus } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import Link from "next/link";

import type { Post, PostToCategory } from "@/types";

type Category = { id: number; name: string; slug: string };

export default function DashboardPage() {
  const utils = trpc.useUtils();
  const { toast } = useToast();
  const { showDrafts, toggleDrafts } = useUI();

  // Categories for assignment
  const { data: categories } = trpc.category.list.useQuery();

  // We'll reuse post.list with a large limit for simplicity in dashboard
  const { data, isLoading } = trpc.post.list.useQuery({
    limit: 50,
    q: "",
    categorySlug: undefined,
  });
  const all = (data?.items ?? []) as Post[];

  const posts = useMemo(
    () => all.filter((p) => (showDrafts ? true : p.published)),
    [all, showDrafts]
  );

  // --- Mutations with optimistic updates ---
  const createPost = trpc.post.create.useMutation({
    onMutate: async (vars) => {
      await utils.post.list.cancel();
      const prev = utils.post.list.getData({ limit: 50, q: "", categorySlug: undefined });
      utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, (old) => {
        if (!old) return old;
        const optimistic = {
          id: Date.now(),
          title: vars.title,
          content: vars.content,
          excerpt: null,
          imageUrl: vars.imageUrl || null,
          slug: "creating-" + Date.now(),
          published: !!vars.published,
          createdAt: new Date(),
          updatedAt: new Date(),
          postCategories: null,
        } satisfies Post;
        return { items: [optimistic, ...old.items], nextCursor: old.nextCursor };
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, ctx.prev);
      toast({ title: "Create failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Post created" }),
    onSettled: () => utils.post.list.invalidate(),
  });

  const updatePost = trpc.post.update.useMutation({
    onMutate: async (vars) => {
      await utils.post.list.cancel();
      const prev = utils.post.list.getData({ limit: 50, q: "", categorySlug: undefined });
      utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, (old) => {
        if (!old) return old;
        return {
          items: old.items.map((p) => {
            const post = p as Post;
            return post.id === vars.id
              ? {
                  ...post,
                  title: vars.title ?? post.title,
                  content: vars.content ?? post.content,
                  excerpt: post.excerpt,
                  imageUrl: vars.imageUrl || post.imageUrl || null,
                  published: typeof vars.published === "boolean" ? vars.published : post.published,
                  updatedAt: new Date(),
                  postCategories: post.postCategories
                } satisfies Post
              : post;
          }),
          nextCursor: old.nextCursor,
        };
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, ctx.prev);
      toast({ title: "Update failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Post updated" }),
    onSettled: () => utils.post.list.invalidate(),
  });

  const deletePost = trpc.post.remove.useMutation({
    onMutate: async (vars) => {
      await utils.post.list.cancel();
      const prev = utils.post.list.getData({ limit: 50, q: "", categorySlug: undefined });
      utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, (old) => {
        if (!old) return old;
        return { 
          items: old.items.filter((p) => p.id !== vars.id),
          nextCursor: old.nextCursor,
        };
      });
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) utils.post.list.setData({ limit: 50, q: "", categorySlug: undefined }, ctx.prev);
      toast({ title: "Delete failed", description: "Please try again.", variant: "destructive" });
    },
    onSuccess: () => toast({ title: "Post deleted" }),
    onSettled: () => utils.post.list.invalidate(),
  });

  const publishedCount = useMemo(() => posts.filter(p => p.published).length, [posts]);
  const draftCount = useMemo(() => posts.filter(p => !p.published).length, [posts]);

  return (
    <motion.main
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-7xl mx-auto p-6 space-y-8"
    >
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-1"
        >
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Manage your blog posts and content</p>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={toggleDrafts}
            className="flex items-center gap-2"
          >
            {showDrafts ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showDrafts ? "Hide Drafts" : "Show Drafts"}
          </Button>
          <NewPostDialog
            onCreate={async (v) => createPost.mutateAsync(v)}
            categories={categories ?? []}
          />
        </motion.div>
      </div>

      {/* Stats Section */}
      <div className="grid md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">Total Posts</h3>
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold">{posts.length}</p>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">Published</h3>
              <Eye className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-2xl font-bold">{publishedCount}</p>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted-foreground">Drafts</h3>
              <EyeOff className="w-4 h-4 text-orange-500" />
            </div>
            <p className="text-2xl font-bold">{draftCount}</p>
          </Card>
        </motion.div>
      </div>

      {/* Posts List */}
      <Card className="overflow-hidden border bg-card">
        <div className="border-b">
          <div className="flex items-center justify-between p-4">
            <h2 className="text-lg font-semibold">Posts</h2>
            <Input 
              placeholder="Search posts..."
              className="max-w-xs"
              // TODO: Implement search functionality
            />
          </div>
        </div>

        <div className="grid grid-cols-12 px-4 py-3 text-sm font-medium border-b bg-muted/40">
          <div className="col-span-5">Title</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Created</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        <AnimatePresence mode="popLayout">
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 text-sm text-muted-foreground"
            >
              Loading posts…
            </motion.div>
          ) : posts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8 text-center"
            >
              <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium">No posts yet</h3>
              <p className="text-sm text-muted-foreground mt-1">Create your first post to get started.</p>
            </motion.div>
          ) : (
            <div className="divide-y divide-border">
              {posts.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="grid grid-cols-12 items-center px-4 py-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="col-span-5">
                    <Link 
                      href={`/posts/${p.slug}`}
                      className="hover:text-primary transition-colors"
                    >
                      {p.title}
                    </Link>
                  </div>
                  <div className="col-span-2">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      p.published 
                        ? "bg-green-500/10 text-green-500" 
                        : "bg-orange-500/10 text-orange-500"
                    }`}>
                      {p.published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="col-span-3 text-sm text-muted-foreground">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <EditPostDialog
                      post={p}
                      categories={categories ?? []}
                      onSave={(v) => updatePost.mutateAsync(v)}
                    />
                    <DeletePostDialog
                      title={p.title}
                      onConfirm={() => deletePost.mutate({ id: p.id })}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </Card>
    </motion.main>
  );
}

function NewPostDialog({
  onCreate,
  categories,
}: {
  onCreate: (v: { title: string; content: string; imageUrl?: string; published?: boolean; categoryIds?: number[] }) => Promise<unknown>;
  categories: Category[];
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [published, setPublished] = useState(false);
  const [selected, setSelected] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Post
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <FileText className="w-6 h-6" />
            Create New Post
          </DialogTitle>
          <DialogDescription className="text-base">
            Share your thoughts with the world. Use markdown to format your content.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-4 space-y-6">
          {/* Title Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Post Title</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <Input 
              placeholder="Enter an engaging title..." 
              value={title} 
              onChange={(e) => {
                setTitle(e.target.value);
                setError(null);
              }}
              className={error ? "border-destructive" : ""}
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-sm text-destructive flex items-center gap-2"
                >
                  <span className="inline-block w-1 h-1 rounded-full bg-destructive" />
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          
          {/* Featured Image Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Featured Image</label>
              <span className="text-xs text-muted-foreground">Optional</span>
            </div>
            <ImageUpload
              value={imageUrl}
              onChange={setImageUrl}
            />
            <p className="text-xs text-muted-foreground">
              Recommended size: 1200x630px. Max size: 5MB.
            </p>
          </div>

          {/* Content Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Content</label>
              <span className="text-xs text-muted-foreground">Required</span>
            </div>
            <div className="relative">
              <Textarea
                rows={15}
                placeholder="# Your amazing content here...

## Markdown Supported
- Use **bold** for emphasis
- Create lists with hyphens
- Add [links](https://example.com)
- And much more!"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="font-mono text-sm resize-none"
              />
              <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                {content.length} characters
              </div>
            </div>
          </div>

          {/* Publication Settings */}
          <div className="space-y-4 rounded-lg border p-4">
            <h3 className="font-medium">Publication Settings</h3>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={published} onCheckedChange={setPublished} />
                <span className="text-sm font-medium">
                  {published ? "Published" : "Draft"}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">
                {published ? "Visible to readers" : "Only visible to you"}
              </span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Categories</label>
              <CategoryMultiSelect
                categories={categories}
                selected={selected}
                onChange={setSelected}
              />
              <p className="text-xs text-muted-foreground">
                Categorize your post to help readers find related content.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t gap-2">
          <Button 
            variant="outline" 
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            className="min-w-[100px]"
            disabled={isSubmitting}
            onClick={async () => {
              try {
                if (title.length < 3) {
                  setError("Title must be at least 3 characters long");
                  return;
                }
                if (!content.trim()) {
                  setError("Content is required");
                  return;
                }

                setIsSubmitting(true);
                await onCreate({
                  title,
                  content,
                  imageUrl: imageUrl || undefined,
                  published,
                  categoryIds: selected
                });

                // Reset form
                setTitle("");
                setContent("");
                setImageUrl("");
                setPublished(false);
                setSelected([]);
                setError(null);
                setOpen(false);
              } catch (err) {
                if (err instanceof Error) {
                  setError(err.message);
                } else {
                  setError("Failed to create post. Please try again.");
                }
              } finally {
                setIsSubmitting(false);
              }
            }}
          >
            <div className="flex items-center gap-2">
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-background border-t-transparent rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Post
                </>
              )}
            </div>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditPostDialog({
  post,
  categories,
  onSave,
}: {
  post: Post;
  categories: Category[];
  onSave: (v: { id: number; title?: string; content?: string; imageUrl?: string; published?: boolean; categoryIds?: number[] }) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content ?? "");
  const [imageUrl, setImageUrl] = useState(post.imageUrl ?? "");
  const [published, setPublished] = useState(post.published);
  const utils = trpc.useUtils();

  // fetch categories assigned to this post (from bySlug) would be ideal,
  // but to keep this page self-contained, we'll lazily leave selected empty unless user picks.
  const [selected, setSelected] = useState<number[]>([]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Pencil className="w-4 h-4" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Settings className="w-6 h-6" />
            Edit Post
          </DialogTitle>
          <DialogDescription className="text-base">
            Update title, content, publication status, or categories.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input 
              value={title} 
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title..."
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Featured Image</label>
            <ImageUpload
              value={imageUrl}
              onChange={setImageUrl}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Content</label>
            <Textarea 
              rows={10} 
              value={content} 
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content in markdown..."
              className="font-mono text-sm"
            />
          </div>
          
          <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
            <div className="flex items-center gap-2">
              <Switch checked={published} onCheckedChange={setPublished} />
              <span className="text-sm font-medium">
                {published ? "Published" : "Draft"}
              </span>
            </div>
            <span className="text-sm text-muted-foreground">
              {published ? "Visible to readers" : "Only visible to you"}
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Categories</label>
            <CategoryMultiSelect
              categories={categories}
              selected={selected}
              onChange={setSelected}
              helper="(If empty, categories remain unchanged)"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            className="min-w-[100px]"
            onClick={async () => {
              await onSave({
                id: post.id,
                title: title.trim() || undefined,
                content: content.trim() || undefined,
                imageUrl: imageUrl.trim() || undefined,
                published,
                categoryIds: selected.length ? selected : undefined, // replace only if chosen
              });
              setOpen(false);
              utils.post.list.invalidate({ limit: 50, q: "", categorySlug: undefined });
            }}
          >
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeletePostDialog({
  title,
  onConfirm,
}: {
  title: string;
  onConfirm: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
          <Trash2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl text-destructive">
            <Trash2 className="w-6 h-6" />
            Delete Post
          </DialogTitle>
          <DialogDescription className="text-base">
            Are you sure you want to delete "{title}"?<br />
            <span className="text-destructive font-medium">This action cannot be undone.</span>
          </DialogDescription>
        </DialogHeader>
        <div className="p-4 mt-2 rounded-lg bg-destructive/10 text-destructive text-sm">
          <p>The post will be permanently deleted, including:</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>All post content and metadata</li>
            <li>Category associations</li>
            <li>The post URL will stop working</li>
          </ul>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="destructive"
            className="min-w-[100px]"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CategoryMultiSelect({
  categories,
  selected,
  onChange,
  helper,
}: {
  categories: Category[];
  selected: number[];
  onChange: (v: number[]) => void;
  helper?: string;
}) {
  const [active, setActive] = useState<string | undefined>(undefined);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        {categories.map((c) => {
          const isOn = selected.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() =>
                onChange(isOn ? selected.filter((i) => i !== c.id) : [...selected, c.id])
              }
              className={`text-xs px-2 py-1 rounded border ${
                isOn ? "bg-primary text-primary-foreground" : "bg-muted"
              }`}
              title={c.slug}
            >
              {c.name}
            </button>
          );
        })}
      </div>
      {helper && <p className="text-xs text-muted-foreground">{helper}</p>}

      {/* Optional: quick add using Select to focus one item */}
      <div className="flex items-center gap-2">
        <Select onValueChange={(v) => setActive(v)}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Quick add category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (!active) return;
            const id = Number(active);
            if (!selected.includes(id)) onChange([...selected, id]);
          }}
        >
          Add
        </Button>
      </div>
    </div>
  );
}