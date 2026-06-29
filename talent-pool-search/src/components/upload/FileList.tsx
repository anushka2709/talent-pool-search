"use client";

import { X, FileText, AlertCircle, CheckCircle2, Loader2, File as FileIcon } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { UploadProgress } from "@/types";
import { cn } from "@/lib/utils";

interface FileListProps {
  files: File[];
  progress: UploadProgress[];
  onRemove: (index: number) => void;
  isUploading: boolean;
}

const statusIcons = {
  uploading: Loader2, parsing: Loader2, scrubbing: Loader2, analyzing: Loader2, saving: Loader2,
  complete: CheckCircle2, error: AlertCircle,
};

const statusLabels: Record<string, string> = {
  uploading: "Uploading...", parsing: "Parsing...", scrubbing: "Scrubbing PII...",
  analyzing: "Analyzing with AI...", saving: "Saving...", complete: "Complete", error: "Failed",
};

export function FileList({ files, progress, onRemove, isUploading }: FileListProps) {
  if (files.length === 0 && progress.length === 0) return null;

  const progressValue = (fileProgress: UploadProgress | undefined) => {
    if (!fileProgress) return 0;
    if (fileProgress.status === "complete") return 100;
    if (fileProgress.status === "error") return fileProgress.progress;
    return fileProgress.progress;
  };

  return (
    <div className="space-y-2.5 stagger-children">
      {files.map((file, index) => {
        const fileProgress = progress.find((p) => p.filename === file.name);
        const Icon = fileProgress ? statusIcons[fileProgress.status] : FileIcon;
        const isActive = fileProgress && fileProgress.status !== "complete" && fileProgress.status !== "error";
        const isComplete = fileProgress?.status === "complete";
        const isError = fileProgress?.status === "error";

        return (
          <div
            key={`${file.name}-${index}`}
            className={cn(
              "flex items-center gap-3 p-4 rounded-xl border transition-all duration-300",
              isError && "border-destructive/20 bg-destructive/[0.03] shadow-sm shadow-destructive/5",
              isComplete && "border-emerald-500/20 bg-emerald-500/[0.03] shadow-sm shadow-emerald-500/5",
              isActive && "border-primary/20 bg-primary/[0.02] shadow-sm shadow-primary/5",
              !fileProgress && "border-border/30 bg-card/40 backdrop-blur-sm hover:bg-accent/20 hover:border-border/50 hover:shadow-sm"
            )}
          >
            <div className={cn(
              "flex items-center justify-center size-9 rounded-lg shrink-0 transition-all duration-300",
              isError && "bg-destructive/10",
              isComplete && "bg-emerald-500/10",
              isActive && "bg-primary/10",
              !fileProgress && "bg-muted/30"
            )}>
              <Icon
                className={cn(
                  "h-[18px] w-[18px]",
                  isComplete && "text-emerald-500",
                  isError && "text-destructive",
                  isActive && "text-primary animate-spin",
                  !fileProgress && "text-muted-foreground/40"
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium truncate">{file.name}</p>
                {isComplete && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium leading-none">
                    Done
                  </span>
                )}
                {isError && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-medium leading-none">
                    Failed
                  </span>
                )}
              </div>
              <p className={cn(
                "text-xs mt-0.5",
                isError ? "text-destructive/70" : isComplete ? "text-emerald-600/70 dark:text-emerald-400/70" : "text-muted-foreground/60"
              )}>
                {fileProgress
                  ? isComplete ? "Successfully processed" : statusLabels[fileProgress.status] || fileProgress.status
                  : `${(file.size / 1024).toFixed(1)} KB`}
              </p>
              {isActive && (
                <Progress value={progressValue(fileProgress)} className="h-1 mt-2.5" />
              )}
              {fileProgress?.error && (
                <p className="text-xs text-destructive/80 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {fileProgress.error}
                </p>
              )}
            </div>
            {!isUploading && !fileProgress && (
              <button
                onClick={() => onRemove(index)}
                className="flex items-center justify-center size-7 rounded-lg hover:bg-accent/50 transition-colors shrink-0"
                aria-label="Remove file"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground/40 hover:text-muted-foreground" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
