"use client";

import { useCallback, useRef, useState } from "react";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

function UploadIllustration({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-full h-full transition-all duration-500", active && "scale-110")}
    >
      <rect x="8" y="8" width="64" height="64" rx="16" className={cn(
        "transition-colors duration-300",
        active ? "fill-primary/10" : "fill-muted/30"
      )} />
      <rect x="8" y="8" width="64" height="64" rx="16" className={cn(
        "transition-all duration-300",
        active ? "stroke-primary/30 stroke-[1.5]" : "stroke-border/40 stroke-[1]"
      )} />
      <path
        d="M40 28V52M28 40H52"
        stroke={active ? "oklch(0.55 0.2 265)" : "oklch(0.55 0.02 264 / 0.4)"}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-all duration-300"
      />
      <rect x="30" y="20" width="20" height="2" rx="1" fill={active ? "oklch(0.55 0.2 265 / 0.2)" : "oklch(0.55 0.02 264 / 0.1)"} className="transition-all duration-300" />
      <rect x="32" y="56" width="16" height="2" rx="1" fill={active ? "oklch(0.55 0.2 265 / 0.15)" : "oklch(0.55 0.02 264 / 0.08)"} className="transition-all duration-300" />
    </svg>
  );
}

export function UploadZone({ onFilesSelected, disabled }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const validFiles = Array.from(files).filter(
        (f) => f.type === "application/pdf" || f.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      );
      if (validFiles.length > 0) onFilesSelected(validFiles);
    },
    [onFilesSelected]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); if (disabled) return; handleFiles(e.dataTransfer.files); },
    [handleFiles, disabled]
  );
  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); }, []);
  const handleDragLeave = useCallback(() => setIsDragging(false), []);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onClick={() => inputRef.current?.click()}
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-300 group",
        isDragging
          ? "border-primary bg-primary/[0.04] shadow-xl shadow-primary/15 scale-[1.02]"
          : "border-muted-foreground/20 hover:border-primary/40 hover:bg-accent/20 hover:shadow-lg hover:shadow-primary/5",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      {isDragging && (
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse" />
      )}
      <input ref={inputRef} type="file" accept=".pdf,.docx" multiple hidden disabled={disabled} onChange={(e) => e.target.files && handleFiles(e.target.files)} />

      <div className="mx-auto mb-5 w-20 h-20">
        <UploadIllustration active={isDragging} />
      </div>

      <p className={cn(
        "text-base font-medium mb-1.5 transition-colors duration-200",
        isDragging ? "text-primary" : "text-foreground/80"
      )}>
        {isDragging ? (
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
            Drop files here
          </span>
        ) : (
          "Drag & drop resumes here"
        )}
      </p>
      <p className="text-sm text-muted-foreground/50">
        or <span className="text-primary/70 hover:text-primary underline underline-offset-2 decoration-primary/30">click to browse</span> &mdash; PDF, DOCX (max {process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || "10"}MB each)
      </p>
    </div>
  );
}
