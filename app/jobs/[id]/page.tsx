import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { ensureWorkerInit, jobOwnedBy } from "@/lib/jobs";
import { JobView } from "@/components/JobView";
import { localizeJob } from "@/lib/i18n/job-errors";
import { getT } from "@/lib/i18n/server";
import { localizePath } from "@/lib/i18n/navigation";
import { buildPageMetadata } from "@/lib/seo";
import { ogLocaleOf } from "@/lib/i18n/locales";

/**
 * La page de suivi d'un import est **dynamique** (`noIndex`) : elle dépend
 * de la session et de la langue courante. Le titre suit donc la langue
 * choisie, comme le reste de l'interface.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return buildPageMetadata({
    title: t.meta.jobTitle,
    description: t.meta.description,
    path: "/jobs",
    noIndex: true,
    ogLocale: ogLocaleOf(locale),
  });
}

export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [session, { locale, urlLocale, t }] = await Promise.all([
    getSession(),
    getT(),
  ]);
  if (!session) redirect(localizePath("/login", urlLocale));

  ensureWorkerInit();
  const { id } = await params;
  const job = jobOwnedBy(id, session.login);
  if (!job) notFound();

  return (
    <main>
      <JobView
        initialJob={localizeJob(job, locale)}
        strings={{ job: t.job, ui: t.ui, repos: t.repos, notFound: t.notFound }}
        locale={locale}
      />
    </main>
  );
}
