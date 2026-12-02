import type { ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export type LoadingVeilProps = {
  /** While true the content keeps its box, hidden and inert, under a skeleton of exactly its size. */
  active: boolean
  /** Announced to screen readers while active. */
  label: string
  children: ReactNode
  /** Extra classes for the wrapper. By default it copies its parent's flex column, gap and alignment. */
  className?: string
}

/**
 * Loading state that cannot shift layout: the real content renders underneath, so the
 * skeleton is the size of what replaces it. When inactive it renders the children as they are.
 */
export function LoadingVeil({ active, label, children, className }: LoadingVeilProps) {
  if (!active) return <>{children}</>
  return (
    <>
      <span data-slot="loading-veil-status" role="status" className="sr-only">
        {label}
      </span>
      <div
        data-slot="loading-veil"
        aria-hidden="true"
        inert
        className={cn("invisible relative flex min-w-0 flex-col [align-items:inherit] [gap:inherit]", className)}
      >
        {children}
        <div data-slot="loading-veil-skeleton" className="visible absolute inset-0 flex flex-col gap-2 overflow-hidden">
          <Skeleton className="h-8 w-full shrink-0 motion-reduce:animate-none" />
          <Skeleton className="min-h-0 w-full flex-1 motion-reduce:animate-none" />
        </div>
      </div>
    </>
  )
}
