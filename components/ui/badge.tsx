import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Pastille d'état, jamais de décoration.
 *
 * Pas de capitale forcée, pas d'interlettrage : le texte est celui du
 * dictionnaire, dans la famille du corps, un cran plus petit. La couleur ne
 * porte que le sens (succès, info, alerte, erreur) et reste posée sur une
 * surface discrète plutôt qu'en pleine saturation.
 */
const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--radius-tag)] border px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border border-go/35 bg-go/10 text-go",
        sky: "border border-sky/35 bg-sky/10 text-sky",
        amber: "border border-amber/40 bg-amber/10 text-amber",
        danger: "border border-danger/40 bg-danger/10 text-danger",
        muted: "border border-edge bg-panel2 text-mist",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
