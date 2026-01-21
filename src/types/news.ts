export interface Category {
  categoryId: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  subCategories?: SubCategory[];
}

export interface SubCategory {
  subCategoryId: number;
  categoryId: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface Tag {
  tagId: number;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface NewsItem {
  id: number;
  newsId: string;
  title: string;
  content: string | null;
  summary: string | null;
  source: string | null;
  language: string;
  imageLink: string | null;
  categoryId: number;
  subCategoryId: number;
  typeOfNews: string | null;
  publisherName: string | null;
  dateOfNews: string | null;
  scoring: number;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
  isPublished: boolean;
  isDelete: boolean;
  tags: string[];
  category: Category;
  subCategory: SubCategory;
}
