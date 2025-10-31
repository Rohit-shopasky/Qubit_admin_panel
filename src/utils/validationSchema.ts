import { object, string, number } from "yup";

export const newsSchema = object().shape({
  title: string().trim().required("Title is required"),
  summary: string().trim().required("Summary is required"),
  source: string().trim().required("Source is required"),
  imageLink: string()
    .trim()
    .url("Must be a valid URL")
    .required("Image link is required"),
  category: string().trim().required("Category is required"),
  subCategory: string().trim().required("Sub-category is required"),
  typeOfNews: string().trim().required("Type of news is required"),
  publisherName: string().trim().required("Publisher name is required"),
  dateOfNews: string().trim().required("Date is required"),
  scoring: number()
    .typeError("Must be a number")
    .required("Score is required")
    .positive("Must be positive")
    .integer("Must be an integer"),
  srNo: number()
    .typeError("Must be a number")
    .required("Sr. No is required")
    .positive("Must be positive")
    .integer("Must be an integer"),
});
