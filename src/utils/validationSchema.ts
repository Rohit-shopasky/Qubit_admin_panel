import { object, string, number, boolean } from "yup";

export const newsSchema = object({
  title: string().trim().required("Title is required"),
  summary: string()
    .trim()
    .required("Summary is required")
    .test("word-count", "Summary must not exceed 75 words", (value) => {
      if (!value) return true;
      const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
      return wordCount <= 75;
    }),
  source: string()
    .trim()
    .url("Source must be a valid URL")
    .required("Source is required"),
  imageLink: string()
    .trim()
    .url("Invalid URL")
    .required("Image URL is required"),
  categoryId: number()
    .required("Category is required")
    .positive("Category is required"),
  subCategoryId: number()
    .required("Sub-category is required")
    .positive("Sub-category is required"),
  typeOfNews: string().trim().required("Type of news is required"),
  publisherName: string().trim().required("Publisher name is required"),
  dateOfNews: string().trim().required("Date is required"),
  tags: string().trim().required("At least one tag is required"),

  scoring: number()
    .transform((_value, originalValue) => {
      if (originalValue === "" || originalValue == null) return undefined;
      const num = Number(originalValue);
      return isNaN(num) ? undefined : num;
    })
    .required("Score is required")
    .min(1, "Score must be 1-100")
    .max(100, "Score must be 1-100")
    .integer("Score must be a whole number"),

  content: string()
    .trim()
    .required("Content is required")
    .test("word-count", "Content must not exceed 75 words", (value) => {
      if (!value) return true;
      const wordCount = value.trim().split(/\s+/).filter(Boolean).length;
      return wordCount <= 75;
    }),
});

export const tagSchema = object({
  name: string().trim().required("Tag name is required"),
  description: string().trim().required("Description is required"),
  isActive: boolean().default(true),
});
