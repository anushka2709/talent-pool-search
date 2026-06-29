"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UploadZone } from "@/components/upload/UploadZone";
import { FileList } from "@/components/upload/FileList";
import { useUpload } from "@/hooks/useUpload";
import { Upload as UploadIcon, ArrowRight, Shield, CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const { files, progress, isUploading, addFiles, removeFile, uploadFiles, reset } = useUpload();
  const router = useRouter();

  const handleUpload = async () => {
    const results = await uploadFiles();
    if (!results) return;
    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;
    const failedItems = results.filter((r) => !r.success);
    if (successCount > 0) toast.success(`${successCount} resume(s) processed successfully`);
    if (failCount > 0) {
      const firstError = failedItems[0]?.error;
      toast.error(`${failCount} resume(s) failed to process${firstError ? `: ${firstError}` : ""}`, { duration: 10000 });
      failedItems.forEach((item) => console.error("Upload failure:", item.filename, item.error));
    }
  };

  const hasSuccess = progress.some((p) => p.status === "complete");
  const hasError = progress.some((p) => p.status === "error");

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="text-center space-y-4 pt-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/[0.08] border border-primary/[0.15] text-xs font-medium text-primary">
          <UploadIcon className="h-3 w-3" />
          AI-Powered Parsing
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          <span className="text-foreground">Upload</span>{" "}
          <span className="bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] bg-clip-text text-transparent">Resumes</span>
        </h1>
        <p className="text-muted-foreground/60 max-w-md mx-auto text-base leading-relaxed">
          Upload candidate resumes to extract structured information using AI
        </p>
      </div>

      <Alert className="border-primary/10 bg-primary/[0.03] text-muted-foreground">
        <Shield className="h-4 w-4 text-primary" />
        <AlertDescription>
          PII (email, phone, LinkedIn, GitHub) is stripped before AI processing. Your data stays secure.
        </AlertDescription>
      </Alert>

      <Card className="overflow-hidden shadow-lg rounded-2xl">
        <div className="h-1 bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)]" />
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-primary" />
            Select Files
          </CardTitle>
          <CardDescription>
            Supported formats: PDF, DOCX (max {process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || "10"}MB each)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <UploadZone onFilesSelected={addFiles} disabled={isUploading} />
          <FileList files={files} progress={progress} onRemove={removeFile} isUploading={isUploading} />

          {files.length > 0 && !isUploading && (
            <div className="flex gap-3 pt-2">
              <Button onClick={handleUpload} className="flex-1 h-10 gap-2 press-effect">
                <UploadIcon className="h-4 w-4" />
                Upload & Process ({files.length} file{files.length > 1 ? "s" : ""})
              </Button>
              <Button variant="outline" onClick={reset} className="press-effect">Clear</Button>
            </div>
          )}

          {isUploading && (
            <Button variant="secondary" className="w-full h-10 animate-pulse-soft" disabled>
              Processing...
            </Button>
          )}

          {hasError && (
            <Button variant="link" className="w-full text-amber-600 dark:text-amber-400" onClick={() => router.push("/setup")}>
              Upload failed — open Setup Guide
            </Button>
          )}

          {hasSuccess && (
            <Button variant="default" className="w-full h-10 gap-2 press-effect" onClick={() => router.push("/candidates")}>
              <CheckCircle2 className="h-4 w-4" />
              View Candidates
              <ArrowRight className="h-4 w-4" />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
