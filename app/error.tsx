"use client";

import { TriangleAlert } from "lucide-react";
import LocaleLink, { usePageErrorCopy } from "@/components/LocaleLink";
import { Button, buttonVariants } from "@/components/ui/button";

/** Keep the layout's language on recoverable page errors. Do not display
 * framework or provider exception text to the visitor. */
export default function PageError({ reset }: { reset: () => void }) {
  const copy = usePageErrorCopy();
  if (!copy) return null; // This boundary is rendered inside the root layout.

  return (
    <main className="mx-auto flex w-full max-w-[52ch] flex-1 flex-col justify-center px-4 py-24 sm:px-6">
      <TriangleAlert className="mb-5 h-5 w-5 text-amber" aria-hidden="true" />
      <h1
        role="alert"
        className="font-display text-[clamp(1.6rem,1.2rem+1.4vw,2.1rem)] font-medium leading-[1.15] tracking-tight text-chalk"
      >
        {copy.title}
      </h1>
      <p className="mt-3 max-w-[46ch] text-lead leading-relaxed text-mist">
        {copy.body}
      </p>
      <div className="mt-7 flex flex-wrap gap-2">
        <Button type="button" onClick={reset}>
          {copy.retry}
        </Button>
        <LocaleLink href="/" className={buttonVariants({ variant: "outline" })}>
          {copy.home}
        </LocaleLink>
      </div>
    </main>
  );
}
