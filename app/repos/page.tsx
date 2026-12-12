import { redirect } from "next/navigation";
import LocaleLink from "@/components/LocaleLink";
import { UploadCloud } from "lucide-react";
import { getSession } from "@/lib/session";
import { getT } from "@/lib/i18n/server";
import { localizePath } from "@/lib/i18n/navigation";
import { RepoBrowser } from "@/components/repos/RepoBrowser";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export async function generateMetadata() {
  const { t } = await getT();
  return { title: t.nav.myRepos, robots: { index: false, follow: false } };
}

export const dynamic = "force-dynamic";

export default async function ReposPage() {
  const [session, { locale, urlLocale, t }] = await Promise.all([
    getSession(),
    getT(),
  ]);
  if (!session) redirect(localizePath("/login", urlLocale));

  return (
    <main className="relative flex-1">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-[clamp(1.75rem,1.4rem+1.4vw,2.25rem)] font-medium leading-[1.1] tracking-tight text-chalk">
                {t.nav.myRepos}
              </h1>
              <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-mist">
                {t.repos.lead}
              </p>
            </div>
            <LocaleLink
              href="/import"
              className={cn(buttonVariants({ variant: "secondary" }))}
            >
              <UploadCloud className="h-4 w-4" />
              {t.nav.importArchive}
            </LocaleLink>
          </div>
        </div>

        <RepoBrowser
          login={session.login}
          locale={locale}
          copy={t.repos}
          ui={t.ui}
          importLabel={t.nav.importArchive}
        />
      </div>
    </main>
  );
}
