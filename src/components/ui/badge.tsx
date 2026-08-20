import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        success:
          "border-success/20 bg-success-surface text-success",
        warning:
          "border-warning/20 bg-warning-surface text-warning",
        info:
          "border-info/20 bg-info-surface text-info",
        // Order Status Variants
        pending:
          "border-status-pending/20 bg-status-pending-surface text-status-pending",
        confirmed:
          "border-status-confirmed/20 bg-status-confirmed-surface text-status-confirmed",
        shipping:
          "border-status-shipping/20 bg-status-shipping-surface text-status-shipping",
        delivered:
          "border-status-delivered/20 bg-status-delivered-surface text-status-delivered",
        cancelled:
          "border-status-cancelled/20 bg-status-cancelled-surface text-status-cancelled",
        // Stock Variants
        "in-stock":
          "border-success/20 bg-success-surface text-success",
        "low-stock":
          "border-warning/20 bg-warning-surface text-warning",
        "out-of-stock":
          "border-destructive/20 bg-destructive-surface text-destructive",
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
