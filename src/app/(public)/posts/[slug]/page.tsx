"use client";

import { trpc } from "@/lib/trpc";
import { useParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { calcReadingTime } from "@/lib/readingTime";
import CategoryTag from "@/components/blog/CategoryTag";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, Share2, ArrowLeft, Eye } from "lucide-react";
import Link from "next/link";

export default function PostDetail() {
  const params = useParams<{ slug: string }>();
  const { data, isLoading, error } = trpc.post.bySlug.useQuery({ slug: params.slug });

  return (
    <AnimatePresence mode="wait">
      {isLoading ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="max-w-4xl mx-auto p-6"
        >
          {/* Skeleton Loading */}
          <div className="space-y-8 animate-pulse">
            <div className="h-8 w-3/4 bg-muted rounded" />
            <div className="space-y-2">
              <div className="h-4 w-1/4 bg-muted rounded" />
              <div className="h-4 w-1/3 bg-muted rounded" />
            </div>
            <div className="aspect-[16/9] w-full bg-muted rounded-lg" />
            <div className="space-y-4">
              <div className="h-4 w-full bg-muted rounded" />
              <div className="h-4 w-5/6 bg-muted rounded" />
              <div className="h-4 w-4/6 bg-muted rounded" />
            </div>
          </div>
        </motion.div>
      ) : error || !data ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="max-w-4xl mx-auto p-6 text-center"
        >
          <div className="space-y-4">
            <div className="text-destructive text-xl font-semibold">Post not found</div>
            <p className="text-muted-foreground">This post may have been removed or doesn't exist.</p>
            <Button asChild variant="outline">
              <Link href="/posts" className="flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Posts
              </Link>
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.main
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="min-h-screen"
        >
          {/* Back Navigation */}
          <div className="bg-muted/30 border-b">
            <div className="max-w-4xl mx-auto px-6 py-4">
              <Button variant="ghost" asChild className="text-muted-foreground hover:text-foreground">
                <Link href="/posts" className="flex items-center gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Posts
                </Link>
              </Button>
            </div>
          </div>

          <article className="max-w-4xl mx-auto px-6 py-12">
            <motion.header
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8 mb-12"
            >
              {/* Title and Metadata */}
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                  {data.title}
                </h1>
                
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(data.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {calcReadingTime(data.content ?? "").minutes} min read
                  </div>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>

                {/* Categories */}
                {data.postCategories?.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex flex-wrap gap-2"
                  >
                    {data.postCategories.map(pc => (
                      <CategoryTag key={pc.category.id} name={pc.category.name} />
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Featured Image */}
              {data.imageUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="relative aspect-[21/9] rounded-xl overflow-hidden shadow-lg"
                >
                  <Image
                    src={data.imageUrl}
                    alt={data.title}
                    fill
                    className="object-cover"
                    priority
                  />
                </motion.div>
              )}
            </motion.header>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-8 md:p-12 prose prose-neutral dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {data.content ?? ""}
                </ReactMarkdown>
              </Card>
            </motion.div>
          </article>
        </motion.main>
      )}
    </AnimatePresence>
  );
}