import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all duration-200 outline-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-gradient-to-r from-[oklch(0.55_0.2_265)] to-[oklch(0.6_0.15_220)] text-white shadow-sm dark:from-[oklch(0.55_0.22_265)] dark:to-[oklch(0.62_0.17_220)]",
        secondary:
          "border-transparent bg-gradient-to-r from-[oklch(0.55_0.2_265/0.1)] to-[oklch(0.6_0.15_220/0.08)] text-[oklch(0.55_0.2_265)] dark:from-[oklch(0.55_0.22_265/0.15)] dark:to-[oklch(0.62_0.17_220/0.1)] dark:text-[oklch(0.62_0.2_265)]",
        destructive:
          "border-transparent bg-gradient-to-r from-destructive/10 to-destructive/5 text-destructive dark:from-destructive/20 dark:to-destructive/10",
        outline:
          "text-foreground border-border/40 bg-transparent",
        success:
          "border-transparent bg-gradient-to-r from-emerald-500/10 to-emerald-400/5 text-emerald-600 dark:from-emerald-500/20 dark:to-emerald-400/10 dark:text-emerald-400",
        warning:
          "border-transparent bg-gradient-to-r from-amber-500/10 to-orange-400/5 text-amber-600 dark:from-amber-500/20 dark:to-orange-400/10 dark:text-amber-400",
        cyan:
          "border-transparent bg-gradient-to-r from-cyan-500/10 to-blue-400/5 text-cyan-600 dark:from-cyan-500/20 dark:to-blue-400/10 dark:text-cyan-400",
        purple:
          "border-transparent bg-gradient-to-r from-purple-500/10 to-pink-400/5 text-purple-600 dark:from-purple-500/20 dark:to-pink-400/10 dark:text-purple-400",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export interface BadgeProps extends React.ComponentProps<"div">, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
