"use client";

/**
 * Vue d'un job : statuts en direct (polling), aperçu de l'archive,
 * choix de la destination, lancement du push, résultat.
 */
import { useEffect, useMemo, useState } from "react";
import LocaleLink, { useLocalizedPath } from "@/components/LocaleLink";
import {
  AlertTriangle,
  Archive,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clipboard,
  Download,
  File,
  FileText,
  Folder,
  GitBranch,
  GitFork,
  Lock,
  RefreshCw,
  Rocket,
  Search,
  Trash2,
  Unlock,
} from "lucide-react";
import type { Dict } from "@/lib/i18n/types";
import type { JobRecord, PreviewEntry } from "@/lib/types";
import { buildRepoLinks } from "@/lib/links";
import type { PushableRepo } from "@/lib/github";
import {
  fill,
  formatBytes,
  formatDateTime,
  formatNumber,
} from "@/lib/i18n/format";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Spinner, IndeterminateBar } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const POLLING = new Set(["queued", "extracting", "pushing"]);

/** Textes de la page de suivi d'un import (section `job` du dictionnaire). */
type JobCopy = Dict["job"];
type JobStrings = Pick<Dict, "job" | "ui" | "repos" | "notFound">;

/**
 * Statut du job : libellé traduit + couleur du badge.
 *
 * Le libellé vient du dictionnaire (donc de la langue choisie) ; seule la
 * couleur reste une décision de mise en forme.
 */
function statusMeta(
  status: JobRecord["status"],
  copy: JobCopy,
): {
  label: string;
  variant: "default" | "sky" | "muted" | "danger" | "amber";
} {
  switch (status) {
    case "queued":
      return { label: copy.statusQueued, variant: "muted" };
    case "extracting":
      return { label: copy.statusExtracting, variant: "sky" };
    case "ready":
      return { label: copy.statusReady, variant: "default" };
    case "pushing":
      return { label: copy.statusPushing, variant: "sky" };
    case "done":
      return { label: copy.statusDone, variant: "default" };
    case "failed":
      return { label: copy.statusFailed, variant: "danger" };
  }
}

const REPO_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

export function JobView({
  initialJob,
  strings,
  locale,
}: {
  initialJob: JobRecord;
  strings: JobStrings;
  /** Langue courante : sert au formatage de la date. */
  locale: string;
}) {
  const [job, setJob] = useState(initialJob);
  const id = job.id;
  const localize = useLocalizedPath();
  const copy = strings.job;

  // ------------------------------------------------------------- polling
  useEffect(() => {
    if (!POLLING.has(job.status)) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const res = await fetch(localize(`/api/jobs/${id}`), {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { job?: JobRecord };
        if (cancelled || !data.job) return;
        const next = data.job;
        // Arborescence parfois très lourde : on ne déclenche un re-render
        // que si l'état a réellement changé (même objet ⇒ pas de rendu).
        setJob((prev) =>
          prev.status === next.status && prev.updatedAt === next.updatedAt
            ? prev
            : next,
        );
      } catch {
        /* on retentera au prochain tick */
      }
    };
    void tick();
    const iv = setInterval(() => void tick(), 1200);
    return () => {
      cancelled = true;
      clearInterval(iv);
    };
  }, [id, job.status, localize]);

  const meta = statusMeta(job.status, copy);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* ------------------------------------------------------- en-tête */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <Archive
            className="mt-1.5 h-5 w-5 shrink-0 text-mist"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h1
              className="truncate font-display text-title font-medium leading-tight tracking-tight text-chalk"
              title={job.filename}
            >
              <bdi>{job.filename}</bdi>
            </h1>
            <p className="mt-1 text-xs text-faint">
              <bdi>{job.login}</bdi>
              {" · "}
              {formatDateTime(job.createdAt, locale)}
              {" · "}
              {formatBytes(job.archiveSize, locale)}
            </p>
          </div>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </div>

      {/* ------------------------------------------------------ états */}
      {(job.status === "queued" || job.status === "extracting") && (
        <ExtractingState copy={copy} />
      )}
      {job.status === "pushing" && <PushingState copy={copy} />}
      {job.status === "ready" && job.preview && (
        <ReadyState
          job={job}
          locale={locale}
          strings={strings}
          onPushing={setJob}
        />
      )}
      {job.status === "done" && job.push && (
        <DoneState job={job} copy={copy} locale={locale} />
      )}
      {job.status === "failed" && (
        <FailedState job={job} strings={strings} onPushing={setJob} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ états */

function ExtractingState({ copy }: { copy: JobCopy }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-10">
        <h2 className="flex items-center gap-2.5 font-display text-title font-medium text-chalk">
          <Spinner className="h-4 w-4 text-mist" />
          {copy.extractingTitle}
        </h2>
        <p className="max-w-[52ch] text-sm leading-relaxed text-mist">
          {copy.extractingBody}
        </p>
        <IndeterminateBar
          label={copy.extractingTitle}
          className="mt-1 max-w-sm"
        />
      </CardContent>
    </Card>
  );
}

function PushingState({ copy }: { copy: JobCopy }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-4 py-10">
        <h2 className="flex items-center gap-2.5 font-display text-title font-medium text-chalk">
          <Spinner className="h-4 w-4 text-go" />
          {copy.pushingTitle}
        </h2>
        <p className="max-w-[52ch] text-sm leading-relaxed text-mist">
          {copy.pushingBody}
        </p>
        <IndeterminateBar label={copy.pushingTitle} className="mt-1 max-w-sm" />
      </CardContent>
    </Card>
  );
}

function FailedState({
  job,
  strings,
  onPushing,
}: {
  job: JobRecord;
  strings: JobStrings;
  onPushing: (job: JobRecord) => void;
}) {
  const { job: copy, ui, notFound } = strings;
  const localize = useLocalizedPath();
  const canReplaceRetry =
    job.errorCode === "CONFLICT" &&
    job.pushOpts?.mode === "existing" &&
    Boolean(job.pushOpts.repo);
  const mustReconnect =
    job.errorCode === "UNAUTHORIZED" || job.errorCode === "SCOPE_MISSING";
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  async function retryReplace() {
    if (!job.pushOpts) return;
    setBusy(true);
    setRetryError(null);
    try {
      const res = await fetch(localize(`/api/jobs/${job.id}/push`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...job.pushOpts, replaceAll: true }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 202) {
        onPushing({
          ...job,
          status: "pushing",
          error: null,
          errorCode: undefined,
        });
        return;
      }
      setRetryError(data.error ?? fill(ui.httpError, { status: res.status }));
    } catch {
      setRetryError(ui.offline);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="border-danger/40">
      <CardContent className="flex flex-col gap-4 py-8">
        <h2 className="flex items-center gap-2.5 font-display text-title font-medium text-danger">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {copy.failureTitle}
        </h2>
        <p className="max-w-[56ch] text-sm leading-relaxed text-mist">
          {job.error ?? ui.failed}
        </p>

        {canReplaceRetry && (
          <div className="w-full max-w-lg rounded-[var(--radius-panel)] bg-amber/10 p-4 text-start border border-amber/30">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-amber">
              <Trash2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{copy.replaceWarning}</span>
            </p>
            {confirming ? (
              <div className="mt-3 flex flex-col gap-2">
                <p className="text-xs text-amber">
                  {fill(copy.confirmRetry, { repo: job.pushOpts?.repo ?? "" })}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={busy}
                    onClick={() => void retryReplace()}
                  >
                    {busy ? <Spinner /> : <RefreshCw className="h-4 w-4" />}
                    {busy ? ui.sending : copy.replaceAll}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => setConfirming(false)}
                  >
                    {ui.cancel}
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                variant="danger"
                className="mt-3"
                onClick={() => setConfirming(true)}
              >
                <RefreshCw className="h-4 w-4" />
                {copy.retryReplace}
              </Button>
            )}
            {retryError && (
              <p role="alert" className="mt-2 text-xs text-danger">
                {retryError}
              </p>
            )}
          </div>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-2">
          {mustReconnect && (
            <LocaleLink href="/api/auth/login" className={buttonVariants({})}>
              <RefreshCw className="h-4 w-4" />
              {copy.reconnect}
            </LocaleLink>
          )}
          <LocaleLink
            href="/import"
            className={buttonVariants({
              variant: mustReconnect ? "outline" : "default",
            })}
          >
            {copy.tryAnother}
          </LocaleLink>
          <LocaleLink href="/" className={buttonVariants({ variant: "ghost" })}>
            {notFound.back}
          </LocaleLink>
        </div>
      </CardContent>
    </Card>
  );
}

function DoneState({
  job,
  copy,
  locale,
}: {
  job: JobRecord;
  copy: JobCopy;
  locale: string;
}) {
  const push = job.push!;
  const localize = useLocalizedPath();
  const links = buildRepoLinks({
    url: push.url,
    fullName: push.fullName,
    branch: push.branch,
    commitSha: push.commitSha,
  });
  const shortSha = push.commitSha?.slice(0, 7);
  const branch = push.branch || "main";
  // Le compteur de fichiers suit la langue de l'interface (1 234 / 1,234).
  const fileCount = formatNumber(job.preview?.fileCount ?? 0, locale);
  // Les libellés restent corrects même avec un seul fichier. On insère les
  // puces après découpage pour isoler le nom de branche et le SHA du texte RTL.
  const [beforeBranch, afterBranch = ""] = copy.doneFiles.split("{branch}");
  const [beforeSha, afterSha = ""] = copy.doneCommit.split("{sha}");
  return (
    <Card className="border-go/35">
      <CardContent className="flex flex-col gap-5 py-8">
        <div className="flex flex-col gap-3">
          <h2 className="flex items-center gap-2.5 font-display text-[clamp(1.35rem,1.15rem+0.8vw,1.75rem)] font-medium leading-tight tracking-tight text-chalk">
            <CheckCircle2
              className="h-5 w-5 shrink-0 text-go"
              aria-hidden="true"
            />
            {copy.doneTitle}
          </h2>
          <p className="max-w-[62ch] text-sm leading-relaxed text-mist">
            {fill(beforeBranch, { count: fileCount })}
            <code className="code break-all rounded-[var(--radius-tag)] border border-edge bg-panel2 px-1.5 py-0.5 text-chalk">
              <bdi>{branch}</bdi>
            </code>
            {fill(afterBranch, { count: fileCount })}
            {shortSha && (
              <>
                {" · "}
                {beforeSha}
                <code
                  dir="ltr"
                  className="code rounded-[var(--radius-tag)] border border-edge bg-panel2 px-1.5 py-0.5 text-chalk"
                >
                  {shortSha}
                </code>
                {afterSha}
              </>
            )}
            {push.created && ` · ${copy.doneCreated}`}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <a
              href={links.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ size: "lg" })}
            >
              <GitFork className="h-4 w-4" />
              {copy.doneOpenGithub}
              <ArrowRight className="h-4 w-4" />
            </a>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => void navigator.clipboard.writeText(links.repoUrl)}
            >
              <Clipboard className="h-4 w-4" />
              {copy.doneCopyLink}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() =>
                (window.location.href = localize(
                  `/api/jobs/${job.id}/download`,
                ))
              }
            >
              <Download className="h-4 w-4" />
              {copy.doneDownload}
            </Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-4">
          <a
            href={links.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="code truncate text-mist underline decoration-edge underline-offset-4 hover:text-chalk"
          >
            {links.repoUrl.replace("https://", "")}
          </a>
          <LocaleLink
            href="/import"
            className="text-xs text-mist underline decoration-edge underline-offset-4 hover:text-chalk"
          >
            {copy.doneImportAnother}
          </LocaleLink>
        </div>
      </CardContent>
    </Card>
  );
}

/* --------------------------------------------------------------- aperçu */

function TreeLine({ entry, locale }: { entry: PreviewEntry; locale: string }) {
  const isDir = entry.path.endsWith("/");
  const clean = isDir ? entry.path.slice(0, -1) : entry.path;
  const parts = clean.split("/");
  const depth = parts.length - 1;
  const name = parts[parts.length - 1];
  const Icon = isDir
    ? Folder
    : entry.path.match(/\.(md|txt|rst|json)$/i)
      ? FileText
      : File;
  return (
    <div
      className="flex items-center justify-between gap-3 rounded px-2 py-1 text-xs hover:bg-panel2"
      style={{ paddingInlineStart: 8 + depth * 14 }}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        <Icon
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            isDir ? "text-chalk" : "text-faint",
          )}
        />
        <span className={cn("truncate", isDir && "text-chalk font-medium")}>
          <bdi>
            {name}
            {isDir && "/"}
          </bdi>
        </span>
      </span>
      {!isDir && entry.size > 0 && (
        <span className="shrink-0 tabular-nums text-faint">
          {formatBytes(entry.size, locale)}
        </span>
      )}
    </div>
  );
}

function PreviewPanel({
  job,
  locale,
  strings,
}: {
  job: JobRecord;
  locale: string;
  strings: JobStrings;
}) {
  const { job: copy, ui } = strings;
  const p = job.preview!;
  const ignoredParts = [
    [".git", p.ignored.gitDirs],
    [copy.systemFiles, p.ignored.systemFiles],
    [copy.symlinks, p.ignored.symlinks],
    [copy.hardlinks, p.ignored.hardlinks ?? 0],
    [copy.blockedPaths, p.ignored.outside],
  ] as const;
  const ignored = ignoredParts
    .filter(([, count]) => count > 0)
    .map(([label, count]) => `${label} (${formatNumber(count, locale)})`);
  const largeExample = p.tooLargeForGitHub.examples[0];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{copy.preview}</CardTitle>
          <Badge
            variant={
              job.format === "rar"
                ? "sky"
                : job.format === "tar"
                  ? "default"
                  : "muted"
            }
          >
            {job.format === "tar" ? "TAR" : job.format?.toUpperCase()}
          </Badge>
        </div>
        <CardDescription>{copy.previewLead}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4 border-y border-edge py-3.5">
          <Stat label={ui.files} value={formatNumber(p.fileCount, locale)} />
          <Stat
            label={copy.extractedSize}
            value={formatBytes(p.totalSize, locale)}
          />
        </div>

        {ignored.length > 0 && (
          <p className="text-xs text-mist">
            <span className="text-chalk">{copy.ignored}</span>{" "}
            {ignored.join(" · ")}
          </p>
        )}

        {p.tooLargeForGitHub.count > 0 && (
          <div className="flex items-start gap-2 rounded-[var(--radius-control)] bg-amber/10 p-3 text-xs leading-relaxed text-amber border border-amber/30">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              {fill(copy.largeWarning, {
                count: formatNumber(p.tooLargeForGitHub.count, locale),
                size: formatBytes(100 * 1024 ** 2, locale),
              })}
              {largeExample && (
                <code className="block text-chalk">
                  <bdi>{largeExample.path}</bdi> (
                  {formatBytes(largeExample.size, locale)})
                </code>
              )}
            </span>
          </div>
        )}

        <div className="max-h-72 overflow-y-auto rounded-[var(--radius-panel)] bg-ink2 p-2 border border-edge">
          {p.tree.map((e) => (
            <TreeLine key={e.path} entry={e} locale={locale} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <div className="truncate text-xs text-mist">{label}</div>
      <div className="mt-1 font-display text-[1.375rem] leading-none tabular-nums text-chalk">
        {value}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- destination */

function ReadyState({
  job,
  locale,
  strings,
  onPushing,
}: {
  job: JobRecord;
  locale: string;
  strings: JobStrings;
  onPushing: (job: JobRecord) => void;
}) {
  const p = job.preview!;
  const { job: copy, ui, repos: repoCopy } = strings;
  const localize = useLocalizedPath();

  // options
  const [stripRoot, setStripRoot] = useState(Boolean(p.singleRootDir));
  const [includeNM, setIncludeNM] = useState(false);

  // destination
  const [dest, setDest] = useState<"new" | "existing">("new");
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");
  const [selectedRepo, setSelectedRepo] = useState("");
  const [search, setSearch] = useState("");

  // avancé
  const [dedicated, setDedicated] = useState(false);
  const [branchName, setBranchName] = useState("");
  const [commitMsg, setCommitMsg] = useState("");

  // remplacement intégral (dépôt existant uniquement, destructif)
  const [replaceAll, setReplaceAll] = useState(false);
  const [replaceConfirm, setReplaceConfirm] = useState(false);

  // état réseau
  const [repos, setRepos] = useState<PushableRepo[] | null>(null);
  const [reposError, setReposError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Chargement des dépôts (une seule fois, à la demande).
  useEffect(() => {
    if (dest !== "existing" || repos !== null) return;
    let cancelled = false;
    fetch(localize("/api/repos"), { cache: "no-store" })
      .then(async (r) => {
        const data = (await r.json()) as {
          repos?: PushableRepo[];
          error?: string;
        };
        if (cancelled) return;
        if (r.ok) setRepos(data.repos ?? []);
        else {
          setRepos([]);
          setReposError(
            data.error ?? fill(repoCopy.loadFailed, { status: r.status }),
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRepos([]);
          setReposError(ui.offline);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [dest, repos, localize, repoCopy.loadFailed, ui.offline]);

  const filtered = useMemo(() => {
    if (!repos) return [];
    const q = search.trim().toLowerCase();
    const list = q
      ? repos.filter((r) => r.full_name.toLowerCase().includes(q))
      : repos;
    return list.slice(0, 60);
  }, [repos, search]);

  const nameValid = REPO_NAME_RE.test(name.trim());
  const replaceActive = dest === "existing" && replaceAll;
  const canPush =
    !busy &&
    (!replaceActive || replaceConfirm) &&
    ((dest === "new" && nameValid) ||
      (dest === "existing" && Boolean(selectedRepo)));

  async function submit() {
    setFormError(null);
    if (!canPush) return;
    setBusy(true);
    try {
      const body = {
        mode: dest,
        name: dest === "new" ? name.trim() : undefined,
        private: visibility === "private",
        repo: dest === "existing" ? selectedRepo : undefined,
        dedicatedBranch: dedicated,
        branchName: dedicated ? branchName.trim() || undefined : undefined,
        replaceAll: replaceActive,
        includeNodeModules: includeNM,
        stripRoot,
        commitMessage: commitMsg.trim() || undefined,
      };
      const res = await fetch(localize(`/api/jobs/${job.id}/push`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 202) {
        onPushing({ ...job, status: "pushing" });
        return;
      }
      setFormError(data.error ?? fill(ui.httpError, { status: res.status }));
    } catch {
      setFormError(ui.offline);
    } finally {
      setBusy(false);
    }
  }

  const defaultBranchHint = `import/${job.filename.replace(/\.[^.]+$/, "").toLowerCase()}`;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
      {/* ---------------------------------------------------- aperçu */}
      <div className="flex flex-col gap-5">
        <PreviewPanel job={job} locale={locale} strings={strings} />

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">{copy.filters}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 pt-1">
            {p.singleRootDir && (
              <CheckRow
                row
                checked={stripRoot}
                onChange={setStripRoot}
                label={
                  <>
                    {fill(copy.stripRoot, { folder: `${p.singleRootDir}/` })}
                    <span className="block text-xs font-normal text-mist">
                      {copy.stripRootHint}
                    </span>
                  </>
                }
              />
            )}
            {p.hasNodeModules && (
              <CheckRow
                row
                checked={includeNM}
                onChange={setIncludeNM}
                label={
                  <>
                    {copy.includeModules}
                    <span className="block text-xs font-normal text-mist">
                      {copy.modulesHint}
                    </span>
                  </>
                }
              />
            )}
            {!p.singleRootDir && !p.hasNodeModules && (
              <p className="text-xs text-mist">{copy.noFilters}</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* -------------------------------------------------- destination */}
      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader>
            <CardTitle>{copy.destination}</CardTitle>
            <CardDescription>{copy.destinationLead}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 pt-1">
            {/* onglets radio */}
            <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-panel)] bg-panel2 p-1 border border-edge">
              <DestTab active={dest === "new"} onClick={() => setDest("new")}>
                <Rocket className="h-4 w-4" /> {copy.newRepo}
              </DestTab>
              <DestTab
                active={dest === "existing"}
                onClick={() => setDest("existing")}
              >
                <GitBranch className="h-4 w-4" /> {copy.existingRepo}
              </DestTab>
            </div>

            {dest === "new" ? (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="repo-name">{ui.repoName}</Label>
                  <Input
                    id="repo-name"
                    dir="ltr"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    autoComplete="off"
                    spellCheck={false}
                  />
                  {name.length > 0 && !nameValid && (
                    <p className="text-xs text-danger">{copy.nameHint}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>{ui.visibility}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <VisBtn
                      active={visibility === "private"}
                      onClick={() => setVisibility("private")}
                      icon={<Lock className="h-3.5 w-3.5" />}
                      title={ui.private}
                      hint={copy.privateHint}
                    />
                    <VisBtn
                      active={visibility === "public"}
                      onClick={() => setVisibility("public")}
                      icon={<Unlock className="h-3.5 w-3.5" />}
                      title={ui.public}
                      hint={copy.publicHint}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mist" />
                  <Input
                    placeholder={repoCopy.filter}
                    aria-label={repoCopy.filter}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="ps-9"
                    autoComplete="off"
                  />
                </div>

                {repos === null && (
                  <div className="flex items-center justify-center gap-2 rounded-[var(--radius-panel)] bg-panel2 py-8 text-sm text-mist border border-edge">
                    <Spinner /> {repoCopy.loading}
                  </div>
                )}
                {repos !== null && reposError && (
                  <div className="flex items-start gap-2 rounded-[var(--radius-panel)] bg-danger/10 p-3 text-xs text-danger border border-danger/25">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {reposError}
                  </div>
                )}
                {repos !== null && !reposError && filtered.length === 0 && (
                  <div className="rounded-[var(--radius-panel)] bg-panel2 py-8 text-center text-sm text-mist border border-edge">
                    {repos.length === 0
                      ? copy.noWritableRepos
                      : repoCopy.emptyFilter}
                  </div>
                )}
                {repos !== null && filtered.length > 0 && (
                  <div className="max-h-64 overflow-y-auto rounded-[var(--radius-panel)] border border-edge">
                    {filtered.map((r) => {
                      const active = selectedRepo === r.full_name;
                      return (
                        <button
                          key={r.full_name}
                          type="button"
                          onClick={() => setSelectedRepo(r.full_name)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 border-b border-edge px-3 py-2.5 text-start text-sm transition-colors last:border-0 cursor-pointer",
                            active
                              ? "bg-go/10 text-chalk"
                              : "hover:bg-panel2 text-mist",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <GitFork
                              className={cn(
                                "h-3.5 w-3.5 shrink-0",
                                active && "text-go",
                              )}
                            />
                            <span className="truncate">{r.full_name}</span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2 text-xs">
                            {r.private && <Lock className="h-3 w-3" />}
                            {active && <Check className="h-4 w-4 text-go" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* options de branche */}
            <div className="border-t border-edge pt-4">
              <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={dedicated}
                  onChange={(e) => setDedicated(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-go"
                />
                <span>
                  {copy.dedicatedBranch}
                  <span className="block text-xs font-normal text-mist">
                    {dest === "existing"
                      ? copy.existingBranchHint
                      : copy.newBranchHint}
                  </span>
                </span>
              </label>
              {dedicated && (
                <Input
                  dir="ltr"
                  aria-label={ui.branch}
                  placeholder={defaultBranchHint}
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="mt-2.5"
                  maxLength={100}
                  autoComplete="off"
                />
              )}
            </div>

            {/* remplacement intégral — dépôt existant uniquement */}
            {dest === "existing" && (
              <div
                className={cn(
                  "border-t border-edge pt-4",
                  replaceAll &&
                    "rounded-[var(--radius-panel)] bg-danger/5 p-3 border border-danger/25",
                )}
              >
                <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={replaceAll}
                    onChange={(e) => {
                      setReplaceAll(e.target.checked);
                      setReplaceConfirm(false);
                    }}
                    className="mt-0.5 h-4 w-4 accent-danger"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 font-medium text-chalk">
                      <Trash2 className="h-4 w-4 text-danger" />
                      {copy.replaceAll}
                    </span>
                    <span className="block text-xs font-normal text-mist">
                      {copy.replaceWarning}
                    </span>
                  </span>
                </label>
                {replaceAll && (
                  <label className="mt-3 flex cursor-pointer items-start gap-2.5 border-t border-danger/20 pt-3 text-sm text-danger">
                    <input
                      type="checkbox"
                      checked={replaceConfirm}
                      onChange={(e) => setReplaceConfirm(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-danger"
                    />
                    <span>{copy.replaceConfirm}</span>
                  </label>
                )}
              </div>
            )}

            {/* avancé */}
            <details className="group border-t border-edge pt-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm text-mist transition-colors hover:text-chalk">
                {copy.advanced}
                <ChevronDown
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-3 flex flex-col gap-1.5">
                <Label htmlFor="commit-msg">{copy.commitLabel}</Label>
                <Input
                  id="commit-msg"
                  placeholder={fill(copy.commitDefault, { name: job.filename })}
                  value={commitMsg}
                  onChange={(e) => setCommitMsg(e.target.value)}
                  maxLength={200}
                />
              </div>
            </details>
          </CardContent>
        </Card>

        {/* action */}
        <div className="flex flex-col gap-3">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[var(--radius-panel)] bg-danger/10 p-3.5 text-sm text-danger border border-danger/25 animate-fade-in"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <Button
            size="lg"
            variant={replaceActive ? "danger" : "default"}
            className="w-full"
            disabled={!canPush}
            onClick={() => void submit()}
          >
            {busy ? (
              <Spinner />
            ) : replaceActive ? (
              <Trash2 className="h-4 w-4" />
            ) : (
              <Rocket className="h-4 w-4" />
            )}
            {busy
              ? ui.sending
              : replaceActive
                ? copy.replaceAll
                : copy.pushGithub}
          </Button>
          {replaceActive && !replaceConfirm && (
            <p className="text-center text-xs text-danger">
              {copy.confirmRequired}
            </p>
          )}
          <p className="text-center text-xs text-mist">{copy.tokenNote}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------- petits éléments */

function DestTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-[var(--radius-control)] py-2 text-sm font-medium transition-colors cursor-pointer",
        active
          ? "border-edge bg-panel text-chalk"
          : "border border-transparent text-mist hover:text-chalk",
      )}
    >
      {children}
    </button>
  );
}

function VisBtn({
  active,
  onClick,
  icon,
  title,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-start gap-0.5 rounded-[var(--radius-panel)] p-3 text-start border transition-colors cursor-pointer",
        active
          ? "border-go/50 bg-go/10"
          : "border-edge bg-panel2 hover:border-mist/40",
      )}
    >
      <span
        className={cn(
          "flex items-center gap-1.5 text-sm font-medium",
          active ? "text-go" : "text-chalk",
        )}
      >
        {icon}
        {title}
      </span>
      <span className="text-xs text-mist">{hint}</span>
    </button>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
  row = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: React.ReactNode;
  row?: boolean;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-2.5 text-sm",
        row && "w-full",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-go"
      />
      <span>{label}</span>
    </label>
  );
}
