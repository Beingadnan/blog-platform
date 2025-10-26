export interface PostToCategory {
  postId: number;
  categoryId: number;
  category?: Category;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  slug: string;
  createdAt: Date;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  excerpt: string | null;
  imageUrl: string | null;
  slug: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
  postCategories: PostToCategory[] | null;
}