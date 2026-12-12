import { redirect } from "next/navigation";
import LocaleLink from "@/components/LocaleLink";
import { localizeActivity } from "@/lib/i18n/activity-errors";
import { getT } from "@/lib/i18n/server";
import { localizePath } from "@/lib/i18n/navigation";
import { ShieldOff } from "lucide-react";
import { getSession } from "@/lib/session";
import {
  staffAccess,
  staffConfigured,
  staffPasswordUpdatedAt,
} from "@/lib/staff";
import { getString } from "@/lib/settings";
import { ensureWorkerInit } from "@/lib/jobs";
import {
  activityStats,
  countEvents,
  listEventLogins,
  listEvents,
  listPings,
  pingStats,
} from "@/lib/db";
import { discordSettingsView, getDiscordSettings } from "@/lib/settings";
import { getMonitorStatus } from "@/lib/discord/monitor";
import type { Dict } from "@/lib/i18n/types";
import { config } from "@/lib/config";
import { StaffPanel } from "@/components/staff/StaffPanel";
import { StaffGate } from "@/components/staff/StaffGate";
import { buttonVariants } from "@/components/ui/button";
import type { ActivityResponse } from "@/lib/staff-types";
import type { ConfigView } from "@/components/staff/HealthPanel";

export async function generateMetadata() {
  const { t } = await getT();
  return {
    title: t.staff.title,
    description: t.staff.lead,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  ensureWorkerInit();

  const [session, { locale, urlLocale, t }] = await Promise.all([
    getSession(),
    getT(),
  ]);
  if (!session) redirect(localizePath("/login", urlLocale));

  // Trois états : « denied » (pas staff), « locked » (staff, mot de passe à
  // saisir), « granted ». On reste discret : pas d'indexation, et aucun détail
  // de configuration n'est affiché (ni nom de compte autorisé, ni variable
  // d'environnement) — l'écran de refus reste muet.
  const access = await staffAccess();
  if (access === "denied") {
    return <NoAccess login={session.login} copy={t} />;
  }
  if (access === "locked") {
    return (
      <StaffGate
        login={session.login}
        copy={{ staff: t.staff, ui: t.ui, notFound: t.notFound }}
      />
    );
  }

  const pings = listPings(60);
  const activity: ActivityResponse = {
    generatedAt: Date.now(),
    events: localizeActivity(listEvents({ limit: 25 }), locale),
    total: countEvents({}),
    stats: activityStats(),
    logins: listEventLogins(40),
    pings,
    uptime: pingStats(24 * 3_600_000),
    page: { limit: 25, offset: 0 },
  };

  const configView: ConfigView = {
    appUrl: config.appUrl,
    jobsDir: config.jobsDir,
    maxUploadBytes: config.limits.maxUploadBytes,
    maxExtractBytes: config.limits.maxExtractBytes,
    maxFiles: config.limits.maxFiles,
    pushesPerHour: config.limits.pushesPerHour,
    uploadsPerHour: config.limits.uploadsPerHour,
    devAuth: config.devAuth,
    sessionSecretSet: Boolean(config.sessionSecret),
    staffLogins: [
      ...config.staffLogins,
      ...config.staffIds.map((id) => String(id)),
    ],
    nodeVersion: process.version,
  };

  return (
    <StaffPanel
      locale={locale}
      copy={{
        staff: t.staff,
        ui: t.ui,
        notFound: t.notFound,
        errors: t.errors,
        activity: t.activity,
        discord: t.discord,
        system: t.system,
        nav: t.nav,
        refreshLabel: t.repos.refresh,
        lastPush: t.repos.lastPush,
        repoCreated: t.job.doneCreated,
        archiveLimit: t.importPage.limitBody,
      }}
      activity={activity}
      settings={{
        settings: discordSettingsView(getDiscordSettings()),
        status: getMonitorStatus(),
        staffConfigured: staffConfigured(),
        persistentSecrets: Boolean(config.sessionSecret),
      }}
      pings={pings}
      uptime={activity.uptime}
      configView={configView}
      security={{
        passwordSet:
          Boolean(getString("staff.passwordHash")) ||
          Boolean(config.staffPassword),
        source: getString("staff.passwordHash")
          ? "panel"
          : config.staffPassword
            ? "env"
            : "none",
        updatedAt: await staffPasswordUpdatedAt(),
      }}
      login={session.login}
    />
  );
}

/** Écran affiché à un compte connecté mais non staff : volontairement muet. */
function NoAccess({ login, copy }: { login: string; copy: Dict }) {
  return (
    <main className="mx-auto flex w-full max-w-[52ch] flex-1 flex-col justify-center px-4 py-24 sm:px-6">
      <ShieldOff className="mb-5 h-5 w-5 text-danger" aria-hidden="true" />
      <h1 className="font-display text-[clamp(1.6rem,1.2rem+1.4vw,2.1rem)] font-medium leading-[1.15] tracking-tight text-chalk">
        {copy.staff.restricted}
      </h1>
      <p className="mt-3 max-w-[46ch] text-lead leading-relaxed text-mist">
        <bdi className="text-chalk">{login}</bdi>
        {". "}
        {copy.errors.STAFF_DENIED}
      </p>

      <div className="mt-7">
        <LocaleLink
          href="/"
          className={buttonVariants({ variant: "secondary" })}
        >
          {copy.notFound.back}
        </LocaleLink>
      </div>
    </main>
  );
}
