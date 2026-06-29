"use client";

import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { CandidateFilters as Filters } from "@/types";

interface CandidateFiltersProps {
  onApply: (filters: Filters) => void;
  currentFilters: Filters;
}

interface FormValues {
  skill: string;
  minExperience: string;
  maxExperience: string;
  location: string;
  search: string;
}

export function CandidateFilters({ onApply, currentFilters }: CandidateFiltersProps) {
  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: {
      skill: currentFilters.skill || "",
      minExperience: currentFilters.minExperience !== undefined ? String(currentFilters.minExperience) : "",
      maxExperience: currentFilters.maxExperience !== undefined ? String(currentFilters.maxExperience) : "",
      location: currentFilters.location || "",
      search: currentFilters.search || "",
    },
  });

  const onSubmit = (data: FormValues) => {
    const filters: Filters = {};
    if (data.skill.trim()) filters.skill = data.skill.trim();
    if (data.location.trim()) filters.location = data.location.trim();
    if (data.search.trim()) filters.search = data.search.trim();
    const minExp = parseInt(data.minExperience, 10);
    if (!isNaN(minExp) && minExp >= 0) filters.minExperience = minExp;
    const maxExp = parseInt(data.maxExperience, 10);
    if (!isNaN(maxExp) && maxExp >= 0) filters.maxExperience = maxExp;
    onApply(filters);
  };

  const handleClear = () => {
    reset({ skill: "", minExperience: "", maxExperience: "", location: "", search: "" });
    onApply({});
  };

  const hasFilters = currentFilters.skill || currentFilters.minExperience !== undefined ||
    currentFilters.maxExperience !== undefined || currentFilters.location || currentFilters.search;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-wrap gap-3 items-end">
      <div className="flex-1 min-w-[200px]">
        <label className="text-[11px] font-semibold text-muted-foreground/50 mb-1.5 block uppercase tracking-wider">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
          <Input placeholder="Full-text search..." className="pl-9 h-9" {...register("search")} />
        </div>
      </div>
      <div className="w-[160px]">
        <label className="text-[11px] font-semibold text-muted-foreground/50 mb-1.5 block uppercase tracking-wider">Skill</label>
        <Input placeholder="e.g. React" className="h-9" {...register("skill")} />
      </div>
      <div className="w-[130px]">
        <label className="text-[11px] font-semibold text-muted-foreground/50 mb-1.5 block uppercase tracking-wider">Min Exp</label>
        <Input type="number" min={0} placeholder="Years" className="h-9" {...register("minExperience")} />
      </div>
      <div className="w-[130px]">
        <label className="text-[11px] font-semibold text-muted-foreground/50 mb-1.5 block uppercase tracking-wider">Max Exp</label>
        <Input type="number" min={0} placeholder="Years" className="h-9" {...register("maxExperience")} />
      </div>
      <div className="w-[160px]">
        <label className="text-[11px] font-semibold text-muted-foreground/50 mb-1.5 block uppercase tracking-wider">Location</label>
        <Input placeholder="e.g. San Francisco" className="h-9" {...register("location")} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" className="h-9 gap-1.5 press-effect">
          <Search className="h-3.5 w-3.5" />
          Search
        </Button>
        {hasFilters && (
          <Button type="button" variant="ghost" size="sm" onClick={handleClear} className="h-9 press-effect">
            <X className="h-3.5 w-3.5 mr-1" />
            Clear
          </Button>
        )}
      </div>
    </form>
  );
}
