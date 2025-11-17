export interface NewsItem {
  id: number;
  title: string;
  summary: string | null;
  source: string | null;
  imageLink: string | null;
  category: string;
  subCategory: string | null;
  typeOfNews: string | null;
  publisherName: string | null;
  dateOfNews: string | null;
  scoring: number;
  srNo: string;
  content: string | null;
  createdAt: string;
  updatedAt: string;
}
