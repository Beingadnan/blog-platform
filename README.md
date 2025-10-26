# Multi-User Blogging Platform

A modern, type-safe blogging platform built with Next.js 16, tRPC, Drizzle ORM, and more.

## Features

### 🔴 Core Features (Priority 1)
- ✅ Blog post CRUD operations
- ✅ Category CRUD operations
- ✅ Category assignments to posts
- ✅ Blog listing page
- ✅ Individual post view
- ✅ Category filtering
- ✅ Responsive navigation
- ✅ Clean, professional UI

### 🟡 Expected Features (Priority 2)
- ✅ Dashboard for post management
- ✅ Draft/Published post status
- ✅ Loading & error states
- ✅ Mobile-responsive design
- ✅ Markdown content support
- ✅ Landing page with 3 sections

### 🟢 Bonus Features (Priority 3)
- ✅ Search functionality
- ✅ Post statistics (reading time)
- ✅ Dark mode support
- ✅ SEO meta tags
- ✅ Pagination

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **API**: tRPC v11 with Zod validation
- **Styling**: Tailwind CSS + shadcn/ui
- **State Management**: 
  - Server State: TanStack Query (via tRPC)
  - UI State: Zustand
- **Content**: Markdown with react-markdown

## Project Structure

```
src/
├── app/                      # Next.js App Router pages
│   ├── (public)/            # Public-facing routes
│   │   ├── posts/          # Blog post pages
│   ├── (dashboard)/        # Admin dashboard
│   └── api/                # API routes (tRPC)
├── components/             # React components
│   ├── ui/                # shadcn/ui components
│   └── blog/              # Blog-specific components
├── server/                # Backend code
│   ├── db/               # Database setup & schema
│   └── trpc/             # tRPC routers & config
└── lib/                  # Shared utilities
```

## tRPC Router Structure

```typescript
// Root router (_app.ts)
export const appRouter = router({
  post: postRouter,      // Post-related operations
  category: categoryRouter, // Category operations
});

// Post Router
- list: Get posts with filtering & pagination
- bySlug: Get single post
- create: Create new post
- update: Update post
- remove: Delete post

// Category Router
- list: Get all categories
- create: Create category
- update: Update category
- remove: Delete category
```

## Setup & Development

1. **Clone & Install**
   ```bash
   git clone <repo>
   cd blog-platform
   pnpm install
   ```

2. **Environment Setup**
   Create `.env.local`:
   ```
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DB?sslmode=require
   ```

3. **Database Setup**
   ```bash
   # Generate migration
   pnpm drizzle-kit generate
   
   # Push to database
   pnpm drizzle-kit push
   
   # Seed data (optional)
   pnpm tsx src/server/db/seed.ts
   ```

4. **Development**
   ```bash
   pnpm dev
   ```

5. **Build & Start**
   ```bash
   pnpm build
   pnpm start
   ```

## Design Decisions

1. **Markdown vs Rich Text**
   - Chose Markdown for simplicity and faster implementation
   - Uses react-markdown for rendering

2. **Client vs Server Pagination**
   - Implemented client-side pagination for better UX
   - Fetches larger sets and paginates in memory

3. **Category Management**
   - Many-to-many relationship for flexibility
   - Optimistic updates for better UX

4. **Image Handling**
   - Optional image URLs for posts
   - Next.js Image optimization

## Time Investment

- Initial Setup: ~2 hours
- Database & tRPC: ~3 hours
- Core Features: ~4 hours
- UI Components: ~3 hours
- Polish & Bonus: ~3 hours
- Documentation: ~1 hour

Total: ~16 hours

## License

MIT License - feel free to use this code for your own projects.# blog-platform
# blog-platform
