import { router, publicProcedure } from "../trpc";
import { z } from "zod";
import { categories } from "@/server/db/schema";
import { categoryCreateSchema, categoryUpdateSchema } from "@/server/validators/category";
import { toSlug } from "@/lib/slug";
import { asc, eq } from "drizzle-orm";

export const categoryRouter = router({
  list: publicProcedure
    .query(async ({ ctx }) => {
      return ctx.db.select().from(categories).orderBy(asc(categories.name));
    }),

  create: publicProcedure
    .input(categoryCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const [created] = await ctx.db.insert(categories).values({
        name: input.name,
        description: input.description,
        slug: toSlug(input.name),
      }).returning();
      return created;
    }),

  update: publicProcedure
    .input(categoryUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const values: Partial<typeof categories.$inferInsert> = {};
      if (input.name) { values.name = input.name; values.slug = toSlug(input.name); }
      if (input.description !== undefined) values.description = input.description ?? null;

      const [updated] = await ctx.db.update(categories)
        .set(values)
        .where(eq(categories.id, input.id))
        .returning();

      if (!updated) throw new Error("Category not found");
      return updated;
    }),

  remove: publicProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(categories).where(eq(categories.id, input.id));
      return { ok: true };
    }),
});