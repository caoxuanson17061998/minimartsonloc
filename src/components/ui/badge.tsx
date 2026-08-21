import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        // Generic & Base
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground border-border",
        accent: "border-transparent bg-accent text-white font-bold",
        coupon:
          "border-[#FED7AA] bg-[#FFF0E6] text-accent font-mono font-bold tracking-wide rounded",
        muted:
          "border-border bg-muted text-muted-foreground",
        success:
          "border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
        warning:
          "border-amber-500/20 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
        info:
          "border-blue-500/20 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
        // Order Status Variants
        pending:
          "border-amber-500/20 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300",
        confirmed:
          "border-blue-500/20 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300",
        shipping:
          "border-purple-500/20 bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300",
        delivered:
          "border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
        cancelled:
          "border-slate-300 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
        // Stock Variants
        "in-stock":
          "border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
        "low-stock":
          "border-amber-500/20 bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 font-medium",
        "out-of-stock":
          "border-rose-500/20 bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
