"use client"
import * as React from "react"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "@/lib/utils"

function Progress({ className, value = 0, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      className={cn(
        "relative h-1.5 w-full overflow-hidden rounded-full bg-muted/40",
        className
      )}
      {...props}
    >
      <ProgressPrimitive.Track className="h-full w-full">
        <ProgressPrimitive.Indicator
          style={{ transform: `translateX(-${100 - (value ?? 0)}%)` }}
          className="h-full w-full flex-1 rounded-full bg-gradient-to-r from-[oklch(0.55_0.2_265)] to-[oklch(0.6_0.15_220)] transition-transform duration-500 ease-out dark:from-[oklch(0.55_0.22_265)] dark:to-[oklch(0.62_0.17_220)]"
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
