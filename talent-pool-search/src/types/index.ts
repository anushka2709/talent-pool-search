export interface ContactInfo {
  name: string | null;
  email: string;
  phone: string;
  linkedinUrl: string;
  githubUrl: string;
}

export interface AIExtraction {
  full_name: string;
  skills: string[];
  yearsOfExperience: number;
  latestJobTitle: string;
  location: string;
  summary: string;
}

export interface Candidate {
  id: string;
  contact_info: ContactInfo;
  ai_extraction: AIExtraction;
  raw_scrubbed_text: string;
  s3_key: string | null;
  filename: string;
  upload_date: string;
  created_at: string;
}

export interface CandidateRow {
  id: string;
  name: string | null;
  latest_job_title: string;
  years_of_experience: number;
  location: string;
  skills: string[];
  upload_date: string;
}

export interface CandidateFilters {
  skill?: string;
  minExperience?: number;
  maxExperience?: number;
  location?: string;
  search?: string;
  education?: string;
  company?: string;
  availability?: string;
  salaryRange?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UploadResult {
  success: boolean;
  candidateId?: string;
  filename: string;
  error?: string;
}

export interface UploadProgress {
  filename: string;
  progress: number;
  status: "uploading" | "parsing" | "scrubbing" | "analyzing" | "saving" | "complete" | "error";
  error?: string;
}
