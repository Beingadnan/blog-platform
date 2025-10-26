"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import CategoryTag from "./CategoryTag";

interface PostCardProps {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  categories: { name: string }[];
  imageUrl?: string;
  featured?: boolean;
}

export default function PostCard({
  slug,
  title,
  excerpt,
  author,
  date,
  categories,
  imageUrl = "/file.svg",
  featured = false,
}: PostCardProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/posts/${slug}`}
      className={`group block overflow-hidden rounded-2xl bg-card text-card-foreground border hover:shadow-lg transition-shadow duration-200 ${
        featured ? "md:col-span-2 md:row-span-2" : ""
      }`}
    >
      <div className="relative w-full aspect-[16/9] overflow-hidden bg-muted">
        <Image
          src={imgError ? "/file.svg" : imageUrl}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          onError={() => setImgError(true)}
          priority={featured}
        />
      </div>
      <div className="p-5 flex flex-col gap-2">
        <div className="text-xs text-muted-foreground">
          {author} • {date}
        </div>
        <h3 className="text-lg font-semibold line-clamp-2">{title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-3">{excerpt}</p>
        <div className="flex flex-wrap gap-2 mt-2">
          {categories?.map((c) => (
            <CategoryTag key={c.name} name={c.name} />
          ))}
        </div>
      </div>
    </Link>
  );
}