import {
  forwardRef,
  type InputHTMLAttributes,
  type LabelHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

/**
 * Champ de saisie.
 *
 * Le filet garde la même épaisseur dans tous les états (un bord qui s'épaissit
 * au focus fait sauter la mise en page) ; le focus est un contour extérieur.
 * La hauteur est identique à celle du bouton voisin.
 */
export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "flex h-10 w-full rounded-[var(--radius-control)] bg-panel2 px-3 py-2 text-sm text-chalk",
        "border border-edge placeholder:text-faint",
        "transition-colors duration-150 ease-out",
        "hover:border-edge2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go",
        "disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
});

export function Label({
  className,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("block text-sm font-medium text-chalk", className)}
      {...props}
    />
  );
}
