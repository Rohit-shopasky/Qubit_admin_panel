import { object, string, number } from "yup";

export const newsSchema = object({
  title: string().trim().required("Title is required"),
  summary: string().trim().required("Summary is required"),
  source: string().trim().required("Source is required"),
  imageLink: string().trim().url("Invalid URL").nullable().optional(),
  category: string().trim().required("Category is required"),
  subCategory: string().trim().required("Sub-category is required"),
  typeOfNews: string().trim().required("Type of news is required"),
  publisherName: string().trim().required("Publisher name is required"),
  dateOfNews: string().trim().required("Date is required"),

  scoring: number()
    .transform((original) => {
      const trimmed = String(original).trim();
      if (trimmed === "" || trimmed === "NaN") return undefined;
      const num = Number(trimmed);
      return Number.isNaN(num) ? undefined : Math.round(num);
    })
    .required("Score is required")
    .min(1, "Score must be 1-10")
    .max(10, "Score must be 1-10")
    .integer("Score must be a whole number (1, 2, ..., 10)"),

  content: string().trim().required("Content is required"),
});
