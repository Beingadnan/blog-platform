"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MotionDiv, MotionSpan } from "@/components/ui/motion";
import { Globe, FileText, Palette, Tag } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="min-h-[90vh] relative flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative max-w-5xl mx-auto text-center px-4 py-20"
        >
          <MotionDiv
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="absolute -z-10 inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 blur-3xl rounded-full"
          />
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Share Your Ideas With The World
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto">
            A modern blogging platform built for creators who want to focus on what matters most - their content.
          </p>
          <MotionDiv 
            className="flex gap-6 justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Link href="/posts">
              <Button size="lg" className="text-lg px-8">
                Start Reading
                <MotionSpan
                  className="ml-2"
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  →
                </MotionSpan>
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Write a Post
              </Button>
            </Link>
          </MotionDiv>
        </MotionDiv>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 bg-muted/50">
        <MotionDiv
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-6xl mx-auto"
        >
          <h2 className="text-4xl font-bold text-center mb-16">
            Everything you need to create
            <span className="text-primary"> amazing content</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <MotionDiv whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
              <Card className="p-6 h-full border-primary/20 hover:border-primary/40 transition-colors">
                <Globe className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Global Reach</h3>
                <p className="text-muted-foreground">
                  Share your stories with readers from around the world instantly.
                </p>
              </Card>
            </MotionDiv>
            <MotionDiv whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
              <Card className="p-6 h-full border-primary/20 hover:border-primary/40 transition-colors">
                <FileText className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Rich Editor</h3>
                <p className="text-muted-foreground">
                  Write beautiful posts with our powerful markdown editor.
                </p>
              </Card>
            </MotionDiv>
            <MotionDiv whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
              <Card className="p-6 h-full border-primary/20 hover:border-primary/40 transition-colors">
                <Palette className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Beautiful Design</h3>
                <p className="text-muted-foreground">
                  Modern, responsive design with dark mode support.
                </p>
              </Card>
            </MotionDiv>
            <MotionDiv whileHover={{ y: -8 }} transition={{ duration: 0.3 }}>
              <Card className="p-6 h-full border-primary/20 hover:border-primary/40 transition-colors">
                <Tag className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-semibold mb-3">Categories</h3>
                <p className="text-muted-foreground">
                  Organize content with powerful category management.
                </p>
              </Card>
            </MotionDiv>
          </div>
        </MotionDiv>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <MotionDiv
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <Card className="p-12 border-primary/20 bg-gradient-to-b from-background to-muted">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to start your blogging journey?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Join our community of writers and readers today.
            </p>
            <Link href="/dashboard">
              <Button size="lg" className="text-lg px-8">
                Get Started
              </Button>
            </Link>
          </Card>
        </MotionDiv>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Blog Platform. Built with Next.js, tRPC, and Drizzle ORM.
          </p>
        </div>
      </footer>
    </main>
  );
}