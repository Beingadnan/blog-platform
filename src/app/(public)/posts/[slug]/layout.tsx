import { Metadata } from "next";
import { trpc } from "@/lib/trpc";

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const post = await trpc.post.bySlug.useQuery({ slug: params.slug });
    const firstParagraph = post.data?.content?.split('\n')[0].slice(0, 160) || 
      "Read this interesting blog post on our platform";

    return {
      title: `${post.data?.title} | Blog Platform`,
      description: firstParagraph,
      openGraph: {
        title: post.data?.title,
        description: firstParagraph,
        type: "article",
        publishedTime: post.data?.createdAt.toISOString(),
        authors: ["Blog Platform"],
        images: post.data?.imageUrl ? [post.data.imageUrl] : [],
      },
      twitter: {
        card: "summary_large_image",
        title: post.data?.title,
        description: firstParagraph,
        images: post.data?.imageUrl ? [post.data?.imageUrl] : [],
      },
      authors: [{ name: "Blog Platform" }],
      alternates: {
        canonical: `/posts/${post.data?.slug}`,
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  } catch (error) {
    return {
      title: "Blog Post | Blog Platform",
      description: "Read interesting articles on our blog platform.",
    };
  }
}

export default function PostLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
