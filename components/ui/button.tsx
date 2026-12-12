import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Contrôles.
 *
 * Une seule recette pleine sur une page (`variant: "default"`), toutes les
 * autres en secondaire fileté ou en texte. Les hauteurs suivent la règle du
 * produit : 44 px sur une page publique (cible tactile), 32 à 40 px dans
 * l'application connectée. Le survol change la couleur, la surface ou le
 * filet — jamais une ombre colorée, jamais une lueur (gate 29).
 */
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "rounded-[var(--radius-control)] font-sans font-medium",
    "transition-[background-color,color,border-color,transform] duration-150 ease-out",
    "select-none cursor-pointer",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go",
    "disabled:cursor-not-allowed disabled:opacity-55",
  ].join(" "),
  {
    variants: {
      variant: {
        /* L'action principale : cuivre plein, encre sombre dessus (4,5:1+). */
        default: "bg-go text-onaccent hover:bg-godeep active:bg-godeep",
        /* Secondaire : surface posée, filet, encre claire. Jamais plus fort. */
        secondary:
          "bg-panel2 text-chalk border border-edge hover:border-edge2 hover:bg-edge/40",
        /* Contour, pour une action utile mais discrète. */
        outline:
          "border border-edge text-chalk hover:border-edge2 hover:bg-panel",
        /* Texte seul : navigation, liens secondaires. */
        ghost: "text-mist hover:bg-panel hover:text-chalk",
        /* Destructif : vermillon, jamais une seconde recette pleine. */
        danger:
          "border border-danger/45 text-danger hover:bg-danger/10 hover:border-danger/70",
      },
      size: {
        /* App connectée. */
        xs: "h-8 px-2.5 text-xs",
        sm: "h-9 px-3 text-sm",
        default: "h-10 px-4 text-sm",
        /* Page publique : cible tactile pleine. */
        lg: "h-12 px-6 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends
    ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
