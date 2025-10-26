import { db } from "./client";
import { categories, posts, postsToCategories } from "./schema";
import { toSlug } from "@/lib/slug";

async function seed() {
  console.log("🌱 Seeding database...");
  
  // Clear existing data
  console.log("🗑️  Clearing existing data...");
  await db.delete(postsToCategories);
  await db.delete(posts);
  await db.delete(categories);

  // Create categories
  const categoryData = [
    { name: "Technology", description: "Latest in tech and software" },
    { name: "Design", description: "UI/UX and visual design" },
    { name: "Development", description: "Programming and development" },
    { name: "AI", description: "Artificial Intelligence and ML" },
    { name: "Web3", description: "Blockchain and cryptocurrencies" },
  ];

  console.log("📦 Creating categories...");
  const createdCategories = await Promise.all(
    categoryData.map(async (cat) => {
      const [created] = await db
        .insert(categories)
        .values({
          name: cat.name,
          description: cat.description,
          slug: toSlug(cat.name),
        })
        .returning();
      return created;
    })
  );

  // Create posts
  const postsData = [
    {
      title: "The Future of Web Development with Next.js",
      excerpt: "Explore how Next.js is revolutionizing web development with its powerful features and optimizations.",
      imageUrl: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=800&auto=format&fit=crop&q=80",
      content: `
# The Future of Web Development with Next.js

Next.js has become the go-to framework for building modern web applications. Its powerful features like:

- Server Components
- App Router
- Streaming SSR
- Edge Runtime

Are changing how we think about web development...
      `,
      categories: ["Technology", "Development"],
    },
    {
      title: "AI-Powered Content Creation: A New Era",
      excerpt: "How artificial intelligence is transforming the way we create and manage content.",
      imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80",
      content: `
# AI-Powered Content Creation

Artificial Intelligence is revolutionizing content creation. Here's how AI is changing the game:

1. Natural Language Processing
2. Automated Content Generation
3. Smart Content Optimization
4. Personalized User Experiences

Let's explore each in detail...
      `,
      categories: ["AI", "Technology"],
    },
    {
      title: "Building Modern Web Applications",
      excerpt: "A comprehensive guide to building scalable and performant web applications.",
      imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
      content: `
# Building Modern Web Applications

Modern web development requires a solid understanding of:

- Frontend Frameworks
- API Design
- Database Architecture
- Performance Optimization

Let's dive into best practices...
      `,
      categories: ["Development", "Technology"],
    },
    {
      title: "The Rise of AI in Development",
      excerpt: "How AI is transforming software development and what it means for developers.",
      imageUrl: "https://images.unsplash.com/photo-1676277791608-ac54503a1953?w=800&auto=format&fit=crop&q=80",
      content: `
# The Rise of AI in Development

AI is changing how we write and maintain code:

- Code Completion
- Bug Detection
- Performance Optimization
- Automated Testing

Let's explore these advancements...
      `,
      categories: ["AI", "Development"],
    },
    {
      title: "Web3 and the Future of the Internet",
      excerpt: "Understanding Web3 technologies and their impact on the future of the internet.",
      imageUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=800&auto=format&fit=crop&q=80",
      content: `
# Web3 and the Future of the Internet

Web3 is revolutionizing how we think about:

- Decentralization
- Digital Ownership
- Smart Contracts
- DApps

Let's explore the future...
      `,
      categories: ["Web3", "Technology"],
    },
    {
      title: "Modern UI/UX Design Principles",
      excerpt: "Essential principles for creating engaging and user-friendly interfaces.",
      imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&auto=format&fit=crop&q=80",
      content: `
# Modern UI/UX Design Principles

Creating effective user interfaces requires:

- Visual Hierarchy
- Accessibility
- Responsive Design
- User-Centered Approach

Let's explore these principles...
      `,
      categories: ["Design"],
    },
    {
      title: "AI and Machine Learning Fundamentals",
      excerpt: "A beginner's guide to understanding AI and ML concepts.",
      imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=80",
      content: `
# AI and Machine Learning Fundamentals

Understanding the basics of AI:

- Neural Networks
- Deep Learning
- Natural Language Processing
- Computer Vision

Let's dive into these concepts...
      `,
      categories: ["AI", "Technology"],
    },
    {
      title: "Building RESTful APIs",
      excerpt: "Best practices for designing and implementing RESTful APIs.",
      imageUrl: "https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800&auto=format&fit=crop&q=80",
      content: `
# Building RESTful APIs

Creating effective APIs requires:

- Resource Planning
- Authentication
- Error Handling
- Documentation

Let's explore these aspects...
      `,
      categories: ["Development"],
    },
    {
      title: "Understanding Blockchain Technology",
      excerpt: "A deep dive into blockchain technology and its applications.",
      imageUrl: "https://images.unsplash.com/photo-1644143379190-08d1149c2b6f?w=800&auto=format&fit=crop&q=80",
      content: `
# Understanding Blockchain Technology

Key concepts in blockchain:

- Distributed Ledgers
- Consensus Mechanisms
- Smart Contracts
- Tokenization

Let's explore these topics...
      `,
      categories: ["Web3", "Technology"],
    },
    {
      title: "Web Accessibility Guidelines",
      excerpt: "Making web applications accessible to everyone.",
      imageUrl: "https://images.unsplash.com/photo-1617791160588-241658c0f566?w=800&auto=format&fit=crop&q=80",
      content: `
# Web Accessibility Guidelines

Creating accessible websites:

- ARIA Labels
- Keyboard Navigation
- Screen Reader Support
- Color Contrast

Let's implement these guidelines...
      `,
      categories: ["Development", "Design"],
    },
  ];

  console.log("📝 Creating posts...");
  for (const post of postsData) {
    // Create post
    const [createdPost] = await db
      .insert(posts)
      .values({
        title: post.title,
        content: post.content,
        excerpt: post.excerpt,
        imageUrl: post.imageUrl,
        slug: toSlug(post.title),
        published: true,
      })
      .returning();

    // Assign categories
    const postCategories = createdCategories.filter((cat) =>
      post.categories.includes(cat.name)
    );

    if (postCategories.length) {
      await db.insert(postsToCategories).values(
        postCategories.map((cat) => ({
          postId: createdPost.id,
          categoryId: cat.id,
        }))
      );
    }
  }

  console.log("✅ Seeding complete!");
}

seed()
  .catch((e) => {
    console.error("❌ Seeding failed:");
    console.error(e);
    process.exit(1);
  });