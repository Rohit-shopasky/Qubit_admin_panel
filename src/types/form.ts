export interface NewsData {
  title: string;
  summary: string;
  source: string;
  imageLink?: string;
  categoryId: number;
  subCategoryId: number;
  typeOfNews: string;
  publisherName: string;
  dateOfNews: string;
  scoring: number;
  content: string;
  tags?: string;
}
