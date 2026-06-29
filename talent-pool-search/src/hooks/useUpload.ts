"use client";

import { useState, useCallback } from "react";
import { UploadProgress } from "@/types";

export function useUpload() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<UploadProgress[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateFileProgress = useCallback(
    (filename: string, update: Partial<UploadProgress>) => {
      setProgress((prev) => {
        const existing = prev.find((p) => p.filename === filename);
        if (existing) {
          return prev.map((p) => (p.filename === filename ? { ...p, ...update } : p));
        }
        return [...prev, { filename, progress: 0, status: "uploading", ...update }];
      });
    },
    []
  );

  const uploadFiles = useCallback(async () => {
    if (files.length === 0) return;
    setIsUploading(true);

    const results: { filename: string; success: boolean; error?: string }[] = [];

    for (const file of files) {
      updateFileProgress(file.name, { progress: 10, status: "uploading" });

      try {
        const formData = new FormData();
        formData.append("file", file);

        updateFileProgress(file.name, { progress: 30, status: "parsing" });

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (data.success) {
          updateFileProgress(file.name, { progress: 100, status: "complete" });
          results.push({ filename: file.name, success: true });
        } else {
          updateFileProgress(file.name, {
            progress: 100,
            status: "error",
            error: data.error || "Upload failed",
          });
          results.push({ filename: file.name, success: false, error: data.error || "Upload failed" });
        }
      } catch (err) {
        updateFileProgress(file.name, {
          progress: 100,
          status: "error",
          error: err instanceof Error ? err.message : "Upload failed",
        });
        results.push({ filename: file.name, success: false, error: err instanceof Error ? err.message : "Upload failed" });
      }
    }

    setIsUploading(false);
    setFiles([]);
    return results;
  }, [files, updateFileProgress]);

  const reset = useCallback(() => {
    setFiles([]);
    setProgress([]);
    setIsUploading(false);
  }, []);

  return {
    files,
    progress,
    isUploading,
    addFiles,
    removeFile,
    uploadFiles,
    updateFileProgress,
    reset,
  };
}
