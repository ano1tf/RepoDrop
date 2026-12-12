"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, Languages, Search } from "lucide-react";
import { localeDefinition, type Locale } from "@/lib/i18n/locales";
import { localeSwitchPath } from "@/lib/i18n/navigation";
import { findLanguages } from "@/lib/i18n/search";
import { cn } from "@/lib/utils";

interface Props {
  locale: Locale;
  changeLabel: string;
  searchLabel: string;
  currentLabel: string;
  emptyLabel: string;
}

export function LanguageSwitcher({
  locale,
  changeLabel,
  searchLabel,
  currentLabel,
  emptyLabel,
}: Props) {
  const [query, setQuery] = useState("");
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const search = useSearchParams()?.toString();
  const returnTo = (pathname ?? "/") + (search ? `?${search}` : "");

  const current = localeDefinition(locale);
  const filtered = useMemo(() => findLanguages(query, locale), [query, locale]);

  const close = useCallback(() => {
    const details = detailsRef.current;
    if (details?.open) {
      details.open = false;
      setQuery("");
    }
  }, []);

  function navigateOptions(event: ReactKeyboardEvent<HTMLDetailsElement>) {
    const details = event.currentTarget;
    if (
      !details.open ||
      event.nativeEvent.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      details.querySelector("summary")?.focus();
      return;
    }

    const links = Array.from(
      details.querySelectorAll<HTMLAnchorElement>("a[lang]"),
    );
    if (!links.length) return;
    const fromSearch = event.target === inputRef.current;
    const index = links.findIndex((link) => link === event.target);
    if (!fromSearch && index < 0) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next = fromSearch
        ? links[delta === 1 ? 0 : links.length - 1]
        : links[index + delta];
      (next ?? inputRef.current)?.focus();
    } else if (!fromSearch && (event.key === "Home" || event.key === "End")) {
      event.preventDefault();
      links[event.key === "Home" ? 0 : links.length - 1]?.focus();
    } else if (fromSearch && event.key === "Enter") {
      event.preventDefault();
      if (links.length === 1) links[0].click();
      else links[0].focus();
    }
  }

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const details = detailsRef.current;
      if (details?.open && !details.contains(e.target as Node)) close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [close]);

  return (
    <details
      ref={detailsRef}
      onKeyDown={navigateOptions}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      }}
      onToggle={(e) => {
        // Pour un aller-retour rapide, le navigateur peut fusionner les deux
        // événements. Le focus doit suivre l’état natif, pas un effet React.
        if (e.currentTarget.open) inputRef.current?.focus();
        else setQuery("");
      }}
      className="sm:relative"
    >
      <summary
        aria-label={`${changeLabel} — ${currentLabel}`}
        title={changeLabel}
        className={cn(
          "flex cursor-pointer list-none items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-2 text-sm text-mist",
          "transition-colors hover:bg-panel2 hover:text-chalk [&::-webkit-details-marker]:hidden",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go",
          "marker:content-none",
        )}
      >
        <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span aria-hidden="true" className="text-base leading-none">
          {current.flag}
        </span>
        <span
          aria-hidden="true"
          className="hidden text-xs font-medium sm:inline"
        >
          {current.code}
        </span>
      </summary>

      <div
        className={cn(
          "absolute inset-x-4 top-full z-50 mt-2 overflow-hidden rounded-[var(--radius-panel)] bg-panel border border-edge sm:inset-x-auto sm:end-0 sm:w-64",
          "shadow-overlay",
        )}
      >
        <div className="border-b border-edge p-2">
          <label className="flex items-center gap-2 rounded-[var(--radius-control)] border border-edge bg-panel2 px-2 py-1.5 focus-within:border-go">
            <Search
              className="h-3.5 w-3.5 shrink-0 text-mist"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              dir="auto"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchLabel}
              aria-label={searchLabel}
              className="w-full bg-transparent text-xs text-chalk outline-none placeholder:text-faint"
            />
          </label>
        </div>

        <ul className="max-h-72 overflow-y-auto p-1">
          {filtered.length === 0 && (
            <li className="px-3 py-2 text-xs text-mist" role="status">
              {emptyLabel}
            </li>
          )}
          {filtered.map((l) => {
            const active = l.code === locale;
            return (
              <li key={l.code}>
                {/* Navigation document : aucun prefetch Next ne change le cookie. */}
                <a
                  href={localeSwitchPath(l.code, returnTo)}
                  rel="nofollow"
                  aria-current={active ? "true" : undefined}
                  lang={l.code}
                  onClick={(e) => {
                    // Le fragment n'est pas transmis au serveur au rendu du lien.
                    if (window.location.hash) {
                      e.currentTarget.href = localeSwitchPath(
                        l.code,
                        returnTo + window.location.hash,
                      );
                    }
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-start text-sm transition-colors",
                    active
                      ? "bg-go/10 text-go border border-go/25"
                      : "text-mist hover:bg-panel2 hover:text-chalk",
                  )}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {l.flag}
                  </span>
                  <span className="flex-1 truncate">
                    <bdi dir={l.dir}>{l.nativeName}</bdi>
                  </span>
                  <span aria-hidden="true" className="code text-2xs opacity-60">
                    {l.code}
                  </span>
                  {active && (
                    <Check
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
