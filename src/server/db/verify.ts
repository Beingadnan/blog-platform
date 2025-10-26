import { db } from "./client.js";
import { posts, categories, postsToCategories } from "./schema.js";
import { desc, sql } from "drizzle-orm";

async function verifyData() {
  console.log("\n📊 Verifying database data...\n");

  // Query posts
  console.log("📝 Posts:");
  console.log("------------------------");
  const allPosts = await db.select().from(posts);
  console.table(allPosts);

  // Query categories
  console.log("\n🏷️  Categories:");
  console.log("------------------------");
  const allCategories = await db.select().from(categories);
  console.table(allCategories);

  // Query relationships with joins
  console.log("\n🔗 Post-Category Relationships:");
  console.log("------------------------");
  const relationships = await db
    .select({
      postTitle: posts.title,
      categoryName: categories.name,
    })
    .from(postsToCategories)
    .leftJoin(posts, sql`${posts.id} = ${postsToCategories.postId}`)
    .leftJoin(categories, sql`${categories.id} = ${postsToCategories.categoryId}`);
  console.table(relationships);
}

verifyData()
  .catch((e) => {
    console.error("❌ Verification failed:");
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    console.log("\n✨ Verification complete!");
  });
