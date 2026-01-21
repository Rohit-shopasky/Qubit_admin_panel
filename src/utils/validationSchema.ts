import { object, string, number, boolean } from "yup";

export const newsSchema = object({
  title: string().trim().required("Title is required"),
  summary: string().trim().required("Summary is required"),
  source: string()
    .trim()
    .url("Source must be a valid URL")
    .required("Source is required"),
  imageLink: string()
    .trim()
    .url("Invalid URL")
    .required("Image URL is required"),
  categoryId: number()
    .transform((original) => {
      const trimmed = String(original).trim();
      if (trimmed === "" || trimmed === "NaN") return undefined;
      const num = Number(trimmed);
      return Number.isNaN(num) ? undefined : num;
    })
    .required("Category is required")
    .positive("Category is required"),
  subCategoryId: number()
    .transform((original) => {
      const trimmed = String(original).trim();
      if (trimmed === "" || trimmed === "NaN") return undefined;
      const num = Number(trimmed);
      return Number.isNaN(num) ? undefined : num;
    })
    .required("Sub-category is required")
    .positive("Sub-category is required"),
  typeOfNews: string().trim().required("Type of news is required"),
  publisherName: string().trim().required("Publisher name is required"),
  dateOfNews: string().trim().required("Date is required"),
  tags: string().trim().required("At least one tag is required"),

  scoring: number()
    .transform((original) => {
      const trimmed = String(original).trim();
      if (trimmed === "" || trimmed === "NaN") return undefined;
      const num = parseInt(trimmed, 10);
      return Number.isNaN(num) ? undefined : num;
    })
    .required("Score is required")
    .min(1, "Score must be 1-100")
    .max(100, "Score must be 1-100")
    .integer("Score must be a whole number"),

  content: string().trim().required("Content is required"),
});

export const tagSchema = object({
  name: string().trim().required("Tag name is required"),
  description: string().trim().required("Description is required"),
  isActive: boolean().default(true),
});
