import { router, publicProcedure } from "../trpc";
import { z } from "zod";
import { and, asc, desc, eq, ilike, lt } from "drizzle-orm";
import { posts, categories, postsToCategories } from "@/server/db/schema";
import { postCreateSchema, postUpdateSchema, postListSchema } from "@/server/validators/post";
import { toSlug } from "@/lib/slug";

export const postRouter = router({
  // List posts with optional search, category filter, and id-cursor pagination
  list: publicProcedure
    .input(postListSchema)
    .query(async ({ ctx, input }) => {
      const { db } = ctx;
      const { q, categorySlug, limit, cursor } = input;

      // If filter by categorySlug, join through posts_to_categories -> categories
      if (categorySlug) {
        const rows = await db
          .select({
            id: posts.id,
            title: posts.title,
            content: posts.content,
            excerpt: posts.excerpt,
            imageUrl: posts.imageUrl,
            slug: posts.slug,
            published: posts.published,
            createdAt: posts.createdAt,
            updatedAt: posts.updatedAt,
          })
          .from(posts)
          .leftJoin(postsToCategories, eq(postsToCategories.postId, posts.id))
          .leftJoin(categories, eq(categories.id, postsToCategories.categoryId))
          .where(
            and(
              eq(categories.slug, categorySlug),
              q ? ilike(posts.title, `%${q}%`) : undefined,
              cursor ? lt(posts.id, cursor) : undefined
            )
          )
          .orderBy(desc(posts.id))
          .limit(limit + 1);

        const nextCursor = rows.length > limit ? rows[limit - 1].id : undefined;
        if (rows.length > limit) rows.pop();

        // Get categories for each post
        const postsWithCategories = await Promise.all(
          rows.map(async (post) => {
            const categories = await db
              .select({
                postId: postsToCategories.postId,
                categoryId: postsToCategories.categoryId,
              })
              .from(postsToCategories)
              .where(eq(postsToCategories.postId, post.id));

            return {
              ...post,
              postCategories: categories.length ? categories : null,
            };
          })
        );

        return { items: postsWithCategories, nextCursor };
      }

      // No category filter
      const rows = await db
        .select({
          id: posts.id,
          title: posts.title,
          content: posts.content,
          excerpt: posts.excerpt,
          imageUrl: posts.imageUrl,
          slug: posts.slug,
          published: posts.published,
          createdAt: posts.createdAt,
          updatedAt: posts.updatedAt,
        })
        .from(posts)
        .where(
          and(
            q ? ilike(posts.title, `%${q}%`) : undefined,
            cursor ? lt(posts.id, cursor) : undefined
          )
        )
        .orderBy(desc(posts.id))
        .limit(limit + 1);

      const nextCursor = rows.length > limit ? rows[limit - 1].id : undefined;
      if (rows.length > limit) rows.pop();

      // Get categories for each post
      const postsWithCategories = await Promise.all(
        rows.map(async (post) => {
          const categories = await db
            .select({
              postId: postsToCategories.postId,
              categoryId: postsToCategories.categoryId,
            })
            .from(postsToCategories)
            .where(eq(postsToCategories.postId, post.id));

          return {
            ...post,
            postCategories: categories.length ? categories : null,
          };
        })
      );

      return { items: postsWithCategories, nextCursor };
    }),

  // Get a post by slug with its categories
  bySlug: publicProcedure
    .input(z.object({ slug: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const post = await ctx.db.query.posts.findFirst({
        where: (p, { eq }) => eq(p.slug, input.slug),
        with: {
          postCategories: {
            with: { category: true },
          },
        },
      });
      if (!post) throw new Error("Post not found");
      return post;
    }),

  // Create post (optional categoryIds assignment)
  create: publicProcedure
    .input(postCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const slug = toSlug(input.title);

      const [created] = await ctx.db
        .insert(posts)
        .values({
          title: input.title,
          content: input.content,
          imageUrl: input.imageUrl || null,
          slug,
          published: input.published ?? false,
        })
        .returning();

      if (input.categoryIds && input.categoryIds.length) {
        await ctx.db.insert(postsToCategories).values(
          input.categoryIds.map((cid) => ({
            postId: created.id,
            categoryId: cid,
          }))
        );
      }
      return created;
    }),

  // Update post; can also fully replace category assignments
  update: publicProcedure
    .input(postUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const values: Partial<typeof posts.$inferInsert> = {};
      if (input.title) {
        values.title = input.title;
        values.slug = toSlug(input.title);
      }
      if (typeof input.published === "boolean") values.published = input.published;
      if (input.content) values.content = input.content;
      if (input.imageUrl !== undefined) values.imageUrl = input.imageUrl || null;

      const [updated] = await ctx.db
        .update(posts)
        .set(values)
        .where(eq(posts.id, input.id))
        .returning();

      if (!updated) throw new Error("Post not found");

      // Replace categories if provided
      if (input.categoryIds) {
        await ctx.db.delete(postsToCategories).where(eq(postsToCategories.postId, updated.id));
        if (input.categoryIds.length) {
          await ctx.db.insert(postsToCategories).values(
            input.categoryIds.map((cid) => ({
              postId: updated.id,
              categoryId: cid,
            }))
          );
        }
      }
      return updated;
    }),

  // Delete post (cascade deletes join table)
  remove: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(posts).where(eq(posts.id, input.id));
      return { ok: true };
    }),
});