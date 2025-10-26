"use client";

import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import PostCard from "@/components/blog/PostCard";
import Pagination from "@/components/blog/Pagination";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, BookOpen, Clock, TrendingUp } from "lucide-react";
import type { Post, PostToCategory, Category } from "@/types";
import { postsToCategories } from "@/server/db/schema";

export default function PostsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const PAGE_SIZE = 9;

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setQ(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data: postsData, isLoading } = trpc.post.list.useQuery({
    limit: 50, // Fetch more items than we need for client-side pagination
    q,
    categorySlug: undefined,
  });

  const { data: categoriesData } = trpc.category.list.useQuery();

  const items = postsData?.items ?? [];
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const posts = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Get categories for a post
  const getPostCategories = (postId: number) => {
    const post = items.find(p => p.id === postId);
    if (!post?.postCategories) return [];

    return (post.postCategories as unknown as PostToCategory[]).map((pc: PostToCategory) => ({
      name: (categoriesData as unknown as Category[])?.find(c => c.id === pc.categoryId)?.name ?? "Unknown"
    })) satisfies { name: string }[];
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden bg-muted/30">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto text-center space-y-6"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Explore Our Blog
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Discover insights, tutorials, and stories from our community
          </p>
          
          <div className="max-w-2xl mx-auto flex gap-4 mt-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search posts…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 w-full"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filter
            </Button>
          </div>

          <div className="flex justify-center gap-8 mt-12 text-sm">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary" />
              <span>{items.length} Posts</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              <span>Updated Daily</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span>Trending Topics</span>
            </div>
          </div>
        </motion.div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Featured Posts */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-16"
        >
          <h2 className="text-2xl font-bold mb-8">Featured Posts</h2>
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid place-items-center py-12"
              >
                <div className="space-y-4 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
                  <p className="text-sm text-muted-foreground">Loading posts...</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid md:grid-cols-3 gap-6"
              >
                {posts.slice(0, 3).map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <PostCard
                      slug={post.slug}
                      title={post.title}
                      excerpt={post.excerpt ?? post.content.slice(0, 150) + "..."}
                      author="Admin"
                      date={new Date(post.createdAt).toLocaleDateString("en-US", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                      categories={getPostCategories(post.id)}
                      imageUrl={post.imageUrl ?? undefined}
                      featured={i === 0}
                    />
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>

        {/* All Posts */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">All Posts</h2>
            {search && (
              <p className="text-sm text-muted-foreground">
                Showing results for "{search}"
              </p>
            )}
          </div>
          
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid place-items-center py-12"
              >
                <div className="space-y-4 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
                  <p className="text-sm text-muted-foreground">Loading posts...</p>
                </div>
              </motion.div>
            ) : posts.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-12"
              >
                <p className="text-muted-foreground">No posts found</p>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {posts.map((post, i) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <PostCard
                        slug={post.slug}
                        title={post.title}
                        excerpt={post.excerpt ?? post.content.slice(0, 150) + "..."}
                        author="Admin"
                        date={new Date(post.createdAt).toLocaleDateString("en-US", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                        categories={getPostCategories(post.id)}
                        imageUrl={post.imageUrl ?? undefined}
                      />
                    </motion.div>
                  ))}
                </div>
                
                <Pagination
                  page={page}
                  pageCount={pageCount}
                  onPageChange={setPage}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      </div>
    </motion.main>
  );
}