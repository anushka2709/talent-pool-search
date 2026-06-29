import { z } from "zod";

const MAX_FILE_SIZE = (parseInt(process.env.MAX_FILE_SIZE_MB || "10", 10)) * 1024 * 1024;

export const uploadFileSchema = z.object({
  filename: z.string().min(1, "Filename is required"),
  size: z.number().max(MAX_FILE_SIZE, `File must be less than ${process.env.MAX_FILE_SIZE_MB || "10"}MB`),
  mimetype: z.enum(["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"], {
    error: "Only PDF and DOC files are supported",
  }),
});

export type UploadFileInput = z.infer<typeof uploadFileSchema>;
