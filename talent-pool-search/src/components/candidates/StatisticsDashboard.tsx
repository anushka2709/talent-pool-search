"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Briefcase, MapPin, BarChart3 } from "lucide-react";
import { CandidateRow } from "@/types";

interface StatisticsDashboardProps {
  candidates: CandidateRow[];
}

const accentColors = [
  { from: "from-primary", to: "to-[oklch(0.6_0.15_220)]", shadow: "shadow-primary/30", glow: "shadow-primary/20" },
  { from: "from-emerald-500", to: "to-emerald-400", shadow: "shadow-emerald-500/30", glow: "shadow-emerald-500/20" },
  { from: "from-amber-500", to: "to-orange-400", shadow: "shadow-amber-500/30", glow: "shadow-amber-500/20" },
  { from: "from-rose-500", to: "to-pink-400", shadow: "shadow-rose-500/30", glow: "shadow-rose-500/20" },
];

export function StatisticsDashboard({ candidates }: StatisticsDashboardProps) {
  const totalCandidates = candidates.length;
  const uniqueSkills = new Set(candidates.flatMap((c) => c.skills)).size;
  const uniqueLocations = new Set(candidates.map((c) => c.location).filter(Boolean)).size;
  const avgExperience = totalCandidates > 0
    ? (candidates.reduce((acc, c) => acc + c.years_of_experience, 0) / totalCandidates).toFixed(1)
    : "0";

  const stats = [
    { title: "Total Candidates", value: totalCandidates, icon: Users, description: "In your talent pool" },
    { title: "Unique Skills", value: uniqueSkills, icon: Briefcase, description: "Across all candidates" },
    { title: "Locations", value: uniqueLocations, icon: MapPin, description: "Geographic distribution" },
    { title: "Avg Experience", value: `${avgExperience}y`, icon: BarChart3, description: "Average years of exp." },
  ];

  return (
    <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 stagger-children">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        const accent = accentColors[i];
        return (
          <Card key={stat.title} className="overflow-hidden group hover:shadow-xl hover:-translate-y-1 hover:shadow-black/20 transition-all duration-300">
            <div className={`h-0.5 bg-gradient-to-r ${accent.from} ${accent.to}`} />
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-[11px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
                {stat.title}
              </CardTitle>
              <div className={`relative size-9 rounded-full bg-gradient-to-br ${accent.from} ${accent.to} flex items-center justify-center shadow-lg ${accent.shadow} transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl ${accent.glow}`}>
                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${accent.from} ${accent.to} opacity-20 blur-md transition-all duration-300 group-hover:opacity-30`} />
                <Icon className="h-4 w-4 text-white relative z-10" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tracking-tight">{stat.value}</div>
              <p className="text-xs text-muted-foreground/50 mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
