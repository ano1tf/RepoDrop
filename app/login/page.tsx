import type { Metadata } from "next";
import LocaleLink from "@/components/LocaleLink";
import { AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import { GITHUB_OAUTH_SCOPES } from "@/lib/github-scopes";
import { config } from "@/lib/config";
import { Wordmark, GitHubIcon } from "@/components/Brand";
import { buttonVariants } from "@/components/ui/button";
import { buildPageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { ogLocaleOf } from "@/lib/i18n/locales";
import { localizePath } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: t.meta.loginTitle,
    description: t.meta.loginDescription,
    path: "/login",
    noIndex: true,
    ogLocale: ogLocaleOf(locale),
  });
}

/**
 * Connexion.
 *
 * Deux colonnes : à gauche ce qu'on demande et pourquoi, à droite le geste
 * unique (autoriser GitHub). Les autorisations OAuth sont détaillées parce
 * qu'elles sont la vraie objection d'un visiteur — un `dl` lisible, pas trois
 * pastilles.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const [{ error }, { urlLocale, t }] = await Promise.all([
    searchParams,
    getT(),
  ]);

  const ERRORS: Record<string, string> = {
    state: t.login.errorState,
    oauth: t.login.errorOauth,
    config: t.login.errorConfig,
    devauth: t.login.errorDevauth,
  };
  const reason = Array.isArray(error) ? error[0] : error;
  const message = reason
    ? Object.hasOwn(ERRORS, reason)
      ? ERRORS[reason]
      : t.login.errorGeneric
    : null;

  return (
    <main className="flex flex-1 items-center px-[var(--gutter)] py-12 sm:py-16">
      <div className="mx-auto grid w-full max-w-[var(--container-page)] items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-20">
        {/* ------------------------------------------------------ le propos */}
        <div className="animate-fade-up">
          <LocaleLink href="/" className="inline-flex" aria-label="RepoDrop">
            <Wordmark />
          </LocaleLink>

          <h1 className="mt-10 max-w-[18ch]">{t.login.title}</h1>
          <p className="mt-5 max-w-[42ch] text-lead leading-relaxed text-mist">
            {t.login.description}
          </p>

          {/* Les trois garanties, sur une ligne, en information secondaire. */}
          <ul className="mt-8 flex flex-col gap-2.5 border-t border-edge pt-6 text-sm text-mist">
            <li className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-go" aria-hidden="true" />
              {t.login.bulletCookie}
            </li>
            <li className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-go"
                aria-hidden="true"
              />
              {t.login.bulletLogout}
            </li>
          </ul>
        </div>

        {/* ------------------------------------------------------- le geste */}
        <div className="panel animate-fade-up p-6 sm:p-7">
          {message && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-panel)] border border-danger/40 bg-danger/10 p-3 text-sm leading-relaxed text-danger"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{message}</span>
            </div>
          )}

          <a
            href={localizePath("/api/auth/login", urlLocale)}
            rel="nofollow"
            className={cn(buttonVariants({ size: "lg" }), "w-full")}
          >
            <GitHubIcon className="h-[1.125rem] w-[1.125rem]" />
            {t.login.continueWithGithub}
          </a>

          {/*
 Les autorisations : un `dl` de définition, scope en mono (c'est un
 identifiant technique), explication en texte courant.
 */}
          <div className="mt-6 border-t border-edge pt-5">
            <h2 className="flex items-center gap-2 text-sm font-medium text-chalk">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-mist"
                aria-hidden="true"
              />
              {t.login.scopesLead}
            </h2>
            <dl className="mt-3 flex flex-col gap-2.5">
              {GITHUB_OAUTH_SCOPES.map((scope) => (
                <div
                  key={scope}
                  className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-3"
                >
                  <dt>
                    <code
                      dir="ltr"
                      className="code inline-block rounded-[var(--radius-tag)] border border-edge bg-ink px-1.5 py-0.5 text-chalk"
                    >
                      {scope}
                    </code>
                  </dt>
                  <dd className="text-xs leading-relaxed text-mist">
                    {t.login.scopes[scope]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {config.devAuth && (
            <div className="mt-6 rounded-[var(--radius-panel)] border-dashed border border-edge p-4">
              <p className="text-xs font-medium text-faint">
                {t.login.devMode}
              </p>
              <a
                href={localizePath("/api/auth/dev-login", urlLocale)}
                rel="nofollow"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "sm" }),
                  "mt-3 w-full",
                )}
              >
                {t.login.devLogin}
              </a>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
