import LocaleLink from "@/components/LocaleLink";
import { FolderSearch } from "lucide-react";
import { getSession } from "@/lib/session";
import { GitHubIcon, Wordmark } from "@/components/Brand";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { localeDefinition } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/format";
import { localizePath } from "@/lib/i18n/navigation";

/**
 * En-tête global (server component).
 *
 * Bords alignés : la marque à gauche, les destinations à droite, une seule
 * action pleine. Une ligne de 64 px, un filet bas d'un pixel, et le flou de
 * fond uniquement parce que du contenu passe dessous (pas pour l'effet).
 */
export async function Header() {
  const [session, { locale, urlLocale, t }] = await Promise.all([
    getSession(),
    getT(),
  ]);

  return (
    <header className="sticky top-0 z-40 border-b border-edge/80 glass pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-[var(--container-page)] items-center justify-between gap-3 px-[var(--gutter)]">
        <LocaleLink
          href="/"
          className="rounded-[var(--radius-control)] text-chalk opacity-100 transition-opacity duration-150 hover:opacity-80"
          aria-label="RepoDrop"
        >
          <Wordmark />
        </LocaleLink>

        <nav aria-label={t.nav.howItWorks} className="flex items-center gap-1">
          <LocaleLink
            href="/#comment"
            className="hidden rounded-[var(--radius-control)] px-3 py-2 text-sm text-mist transition-colors duration-150 hover:bg-panel2 hover:text-chalk lg:inline-block"
          >
            {t.nav.howItWorks}
          </LocaleLink>

          <LanguageSwitcher
            locale={locale}
            changeLabel={t.nav.languageChange}
            searchLabel={t.nav.languageSearch}
            currentLabel={fill(t.nav.languageCurrent, {
              name: localeDefinition(locale).nativeName,
            })}
            emptyLabel={t.nav.languageEmpty}
          />

          {session ? (
            <>
              {/* libellé complet à partir de md, icône seule en dessous : sur un
                  téléphone, la barre doit quand même mener aux dépôts */}
              <LocaleLink
                href="/repos"
                className="hidden items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-2 text-sm text-mist transition-colors duration-150 hover:bg-panel2 hover:text-chalk md:inline-flex"
              >
                <FolderSearch className="h-4 w-4" aria-hidden="true" />
                {t.nav.myRepos}
              </LocaleLink>
              <LocaleLink
                href="/repos"
                aria-label={t.nav.myRepos}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-control)] text-mist transition-colors duration-150 hover:bg-panel2 hover:text-chalk md:hidden"
              >
                <FolderSearch className="h-4 w-4" aria-hidden="true" />
              </LocaleLink>
              <LocaleLink
                href="/import"
                className={cn(
                  buttonVariants({ size: "sm" }),
                  "hidden xl:inline-flex",
                )}
              >
                {t.nav.importArchive}
              </LocaleLink>
              <LocaleLink
                href="/import"
                className={cn(
                  buttonVariants({ size: "sm", variant: "secondary" }),
                  "xl:hidden",
                )}
              >
                {t.nav.importShort}
              </LocaleLink>
              <span className="hidden items-center gap-2 rounded-[var(--radius-control)] border border-edge bg-panel2 py-1 ps-1 pe-3 sm:flex">
                {session.avatar ? (
                  <img
                    src={session.avatar}
                    alt={t.nav.avatarAlt.replace("{login}", session.login)}
                    className="h-6 w-6 rounded-full"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-go/15 text-xs font-semibold text-go">
                    {session.login.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="max-w-28 truncate text-xs font-medium text-chalk">
                  {session.login}
                </span>
              </span>
              <a
                href={localizePath("/api/auth/logout", urlLocale)}
                rel="nofollow"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden sm:inline-flex",
                )}
              >
                {t.nav.logout}
              </a>
            </>
          ) : (
            <>
              <LocaleLink
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden md:inline-flex",
                )}
              >
                {t.nav.login}
              </LocaleLink>
              <LocaleLink
                href="/login"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                <GitHubIcon />
                {t.nav.start}
              </LocaleLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
