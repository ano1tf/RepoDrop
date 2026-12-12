"use client";

/**
 * Détail d'un dépôt : arborescence navigable, aperçu des fichiers, sélecteur de
 * branche et actions rapides.
 *
 * Tout est chargé à la demande (un dossier = une requête, un fichier = une
 * requête). Le contenu d'un fichier est affiché comme du texte brut dans un
 * <pre> : jamais injecté en HTML, donc pas de XSS via un README ou un SVG.
 */
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  File as FileIcon,
  FileCode,
  FileText,
  Folder,
  GitBranch,
  Link2,
  Loader2,
  RefreshCw,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RepoActions } from "./RepoActions";
import { cn } from "@/lib/utils";
import { useLocalizedPath } from "@/components/LocaleLink";
import {
  fill,
  formatBytes,
  formatNumber,
  formatRelativeTime,
} from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";
import type { Dict } from "@/lib/i18n/types";
import type {
  BlobView,
  Branch,
  RepoSummary,
  TreeEntry,
} from "@/lib/repo-types";
import type { RepoView } from "@/lib/repo-view";

/** Icône selon l'extension, pour repérer vite le type de fichier. */
function iconFor(name: string) {
  const ext = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  if (
    [
      "ts",
      "tsx",
      "js",
      "jsx",
      "mjs",
      "cjs",
      "py",
      "rb",
      "go",
      "rs",
      "java",
      "php",
      "c",
      "cpp",
      "cs",
      "sh",
    ].includes(ext)
  ) {
    return <FileCode className="h-4 w-4 shrink-0 text-mist" />;
  }
  if (["md", "txt", "rst", "adoc"].includes(ext)) {
    return <FileText className="h-4 w-4 shrink-0 text-mist" />;
  }
  return <FileIcon className="h-4 w-4 shrink-0 text-mist" />;
}

export function RepoDetail({
  fullName,
  locale,
  copy,
  ui,
  view,
  onViewChange,
  onBack,
  onChanged,
  onDeleted,
}: {
  fullName: string;
  locale: Locale;
  copy: Dict["repos"];
  ui: Dict["ui"];
  view: RepoView;
  onViewChange: (patch: Partial<RepoView>, push?: boolean) => void;
  onBack: () => void;
  /** Le dépôt a été renommé / modifié : la liste doit se rafraîchir. */
  onChanged: (next: RepoSummary) => void;
  onDeleted: (fullName: string) => void;
}) {
  const localize = useLocalizedPath();
  const [owner, name] = fullName.split("/");
  const [repo, setRepo] = useState<RepoSummary | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  // La branche, le dossier et le fichier sont des états de navigation : ils
  // viennent de l'URL pour survivre au rafraîchissement et aux liens partagés.
  const { ref, path, file: filePath } = view;
  const activeRef = ref || repo?.default_branch || "";
  const [entries, setEntries] = useState<TreeEntry[] | null>(null);
  const [empty, setEmpty] = useState(false);
  const [file, setFile] = useState<BlobView | null>(null);
  const [loading, setLoading] = useState(true);
  const [fileLoading, setFileLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showActions, setShowActions] = useState(false);

  /** Charge le dépôt + ses branches, une seule fois par dépôt. */
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setEntries(null);
    setFile(null);
    setBranches([]);
    setRepo(null);

    (async () => {
      try {
        const res = await fetch(
          localize(
            `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
          ),
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => ({}))) as {
          repo?: RepoSummary;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.repo) {
          setError(data.error ?? fill(ui.httpError, { status: res.status }));
          setLoading(false);
          return;
        }
        setRepo(data.repo);
        // Un lien sans `ref` suit la branche par défaut, qui peut changer au
        // renommage ou dans les réglages GitHub. On l'inscrit dans l'URL après
        // avoir chargé les métadonnées.
        if (!view.ref) onViewChange({ ref: data.repo.default_branch });

        const br = await fetch(
          localize(
            `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/branches`,
          ),
          { cache: "no-store" },
        );
        const brData = (await br.json().catch(() => ({}))) as {
          branches?: Branch[];
        };
        if (!cancelled && br.ok) setBranches(brData.branches ?? []);
      } catch {
        if (!cancelled) setError(ui.offline);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [owner, name, onViewChange, localize, ui]);

  /** Charge le dossier courant. */
  const loadTree = useCallback(
    async (nextPath: string, nextRef: string) => {
      setLoading(true);
      setError("");
      setFile(null);
      try {
        const qs = new URLSearchParams();
        if (nextPath) qs.set("path", nextPath);
        if (nextRef) qs.set("ref", nextRef);
        const res = await fetch(
          localize(
            `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/tree?${qs}`,
          ),
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => ({}))) as {
          entries?: TreeEntry[];
          empty?: boolean;
          error?: string;
        };
        if (!res.ok) {
          setError(data.error ?? fill(ui.httpError, { status: res.status }));
          setEntries(null);
          return;
        }
        setEntries(data.entries ?? []);
        setEmpty(data.empty === true);
      } catch {
        setError(ui.offline);
      } finally {
        setLoading(false);
      }
    },
    [owner, name, localize, ui],
  );

  // Recharge le dossier dès qu'on navigue, qu'on change de branche, ou que le
  // dépôt vient d'être modifié (un renommage change l'identité de `repo`).
  useEffect(() => {
    if (repo) void loadTree(path, activeRef);
  }, [repo, path, activeRef, loadTree]);

  /** Charge le fichier indiqué dans l'URL (ouvre aussi les liens directs). */
  useEffect(() => {
    if (!repo || !filePath) {
      setFile(null);
      setFileLoading(false);
      return;
    }

    let cancelled = false;
    setFileLoading(true);
    setError("");
    const qs = new URLSearchParams({ path: filePath });
    if (activeRef) qs.set("ref", activeRef);

    (async () => {
      try {
        const res = await fetch(
          localize(
            `/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/blob?${qs}`,
          ),
          { cache: "no-store" },
        );
        const data = (await res.json().catch(() => ({}))) as {
          blob?: BlobView;
          error?: string;
        };
        if (cancelled) return;
        if (!res.ok || !data.blob) {
          setError(data.error ?? fill(ui.httpError, { status: res.status }));
          setFile(null);
          return;
        }
        setFile(data.blob);
      } catch {
        if (!cancelled) {
          setError(ui.offline);
          setFile(null);
        }
      } finally {
        if (!cancelled) setFileLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [repo, owner, name, filePath, activeRef, localize, ui]);

  /** La sélection du fichier est portée par l'URL ; l'effet ci-dessus le charge. */
  function openFile(entry: TreeEntry) {
    onViewChange({ file: entry.path }, true);
  }

  /** Navigue dans l'arborescence et abandonne l'aperçu de fichier courant. */
  function navigatePath(nextPath: string) {
    onViewChange({ path: nextPath, file: "" }, true);
  }

  async function copyContent() {
    if (!file?.content) return;
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError(ui.copyFailed);
    }
  }

  const crumbs = path ? path.split("/") : [];

  if (loading && !repo) {
    return (
      <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-panel p-8 text-sm text-mist border border-edge">
        <Loader2 className="h-4 w-4 animate-spin" />
        {ui.loading}
      </div>
    );
  }

  if (!repo) {
    return (
      <div className="rounded-[var(--radius-card)] bg-panel p-6 border border-edge">
        <p className="text-sm text-danger">{error || copy.inaccessible}</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {copy.backToList}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* -------------------------------------------------------- en-tête */}
      <div className="rounded-[var(--radius-card)] bg-panel p-4 border border-edge sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                {copy.backToList}
              </Button>
              <h2 className="truncate text-lg font-semibold tracking-tight">
                <bdi dir="ltr">
                  <span className="text-mist">{repo.owner}/</span>
                  {repo.name}
                </bdi>
              </h2>
            </div>
            {repo.description && (
              <p className="mt-2 text-sm text-mist" dir="auto">
                {repo.description}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-mist">
              <Badge variant={repo.private ? "muted" : "sky"}>
                {repo.private ? ui.private : ui.public}
              </Badge>
              {repo.language && <Badge variant="muted">{repo.language}</Badge>}
              {repo.archived && <Badge variant="amber">{ui.archived}</Badge>}
              {repo.fork && <Badge variant="muted">{ui.fork}</Badge>}
              <span>{formatBytes(repo.size * 1024, locale)}</span>
              {repo.pushed_at && (
                <span>
                  ·{" "}
                  {fill(copy.lastPush, {
                    time: formatRelativeTime(
                      Date.parse(repo.pushed_at),
                      locale,
                    ),
                  })}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {branches.length > 0 && (
              <label className="flex items-center gap-1.5 rounded-[var(--radius-control)] bg-panel2 px-2.5 py-1.5 text-xs border border-edge">
                <GitBranch className="h-3.5 w-3.5 text-go" />
                <select
                  value={activeRef}
                  aria-label={ui.branch}
                  onChange={(e) =>
                    onViewChange(
                      { ref: e.target.value, path: "", file: "" },
                      true,
                    )
                  }
                  className="max-w-[12rem] truncate bg-transparent text-chalk outline-none"
                >
                  {branches.map((b) => (
                    <option key={b.name} value={b.name} className="bg-panel">
                      {b.protected
                        ? fill(copy.protected, { branch: b.name })
                        : b.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {/*
 Téléchargement de l'archive du dépôt : simple lien, donc c'est le
 navigateur qui suit la progression et enregistre le fichier.
 `ref` suit le sélecteur de branche courant.
 */}
            {(["zip", "tar.gz"] as const).map((fmt) => (
              <a
                key={fmt}
                href={localize(
                  `/api/repos/${encodeURIComponent(repo.owner)}/${encodeURIComponent(
                    repo.name,
                  )}/archive?format=${encodeURIComponent(fmt)}${
                    activeRef ? `&ref=${encodeURIComponent(activeRef)}` : ""
                  }`,
                )}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] bg-panel2 px-3 py-1.5 text-xs text-chalk border border-edge transition-colors hover:bg-edge/60"
                title={fill(ui.downloadFormat, { format: fmt })}
              >
                <Download className="h-3.5 w-3.5 text-go" />.{fmt}
              </a>
            ))}
            <a
              href={repo.html_url}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs text-mist border border-edge transition-colors hover:text-chalk"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              GitHub
            </a>
            <Button
              variant={showActions ? "secondary" : "outline"}
              size="sm"
              onClick={() => setShowActions((v) => !v)}
            >
              <Settings2 className="h-3.5 w-3.5" />
              {ui.actions}
            </Button>
          </div>
        </div>

        {showActions && (
          <div className="mt-4">
            <RepoActions
              repo={repo}
              copy={copy}
              ui={ui}
              onUpdated={(next) => {
                setRepo(next);
                onChanged(next);
              }}
              onDeleted={onDeleted}
            />
          </div>
        )}
      </div>

      {error && (
        <p className="rounded-[var(--radius-control)] bg-danger/10 px-3 py-2 text-xs text-danger border border-danger/30">
          {error}
        </p>
      )}

      {/* ------------------------------------------------- fil d'ariane */}
      <nav className="flex flex-wrap items-center gap-1 text-xs">
        <button
          type="button"
          onClick={() => navigatePath("")}
          className={cn(
            "rounded px-1.5 py-1 transition-colors hover:bg-panel2",
            path ? "text-go" : "text-chalk",
          )}
        >
          {repo.name}
        </button>
        {crumbs.map((c, i) => {
          const target = crumbs.slice(0, i + 1).join("/");
          const last = i === crumbs.length - 1;
          return (
            <span key={target} className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3 text-faint rtl:rotate-180" />
              <button
                type="button"
                onClick={() => navigatePath(target)}
                disabled={last}
                className={cn(
                  "rounded px-1.5 py-1 transition-colors",
                  last ? "text-chalk" : "text-go hover:bg-panel2",
                )}
              >
                <bdi>{c}</bdi>
              </button>
            </span>
          );
        })}
        <button
          type="button"
          onClick={() => void loadTree(path, activeRef)}
          className="ms-2 inline-flex items-center gap-1 rounded px-1.5 py-1 text-mist transition-colors hover:bg-panel2 hover:text-chalk"
          title={copy.refreshFolder}
          aria-label={copy.refreshFolder}
        >
          <RefreshCw className="h-3 w-3" />
        </button>
      </nav>

      {/* -------------------------------------------------------- contenu */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {/* ------------------------------------------------ arborescence */}
        <section className="overflow-hidden rounded-[var(--radius-card)] bg-panel border border-edge">
          <header className="flex items-center justify-between gap-2 border-b border-edge px-4 py-2.5 text-xs text-mist">
            <span className="flex items-center gap-2">
              <Folder className="h-3.5 w-3.5 text-go/80" />
              {path ? <bdi>{path}</bdi> : copy.root}
            </span>
            <span>
              {entries
                ? fill(copy.entries, {
                    count: formatNumber(entries.length, locale),
                  })
                : "…"}
            </span>
          </header>

          {loading ? (
            <p className="flex items-center gap-2 px-4 py-8 text-sm text-mist">
              <Loader2 className="h-4 w-4 animate-spin" />
              {ui.loading}
            </p>
          ) : empty && !file ? (
            <p className="px-4 py-8 text-sm text-mist">{copy.emptyTree}</p>
          ) : (
            <ul className="max-h-[32rem] divide-y divide-edge overflow-y-auto">
              {(entries ?? []).map((entry) => {
                const isDir = entry.type === "dir";
                const active = file?.path === entry.path;
                return (
                  <li key={entry.path}>
                    <button
                      type="button"
                      onClick={() =>
                        isDir ? navigatePath(entry.path) : openFile(entry)
                      }
                      className={cn(
                        "flex w-full items-center gap-2.5 py-2 pe-4 ps-4 text-start text-sm transition-colors",
                        active
                          ? "border-s-2 border-s-go bg-go/[0.07] text-chalk"
                          : "text-mist hover:bg-panel2 hover:text-chalk",
                      )}
                    >
                      {isDir ? (
                        <Folder className="h-4 w-4 shrink-0 text-mist" />
                      ) : (
                        iconFor(entry.name)
                      )}
                      <span className="truncate">
                        <bdi>{entry.name}</bdi>
                      </span>
                      <span className="ms-auto shrink-0 text-xs text-faint">
                        {isDir ? "" : formatBytes(entry.size, locale)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* ------------------------------------------------------ aperçu */}
        <section className="overflow-hidden rounded-[var(--radius-card)] bg-panel border border-edge">
          {!file ? (
            <p className="px-4 py-10 text-center text-sm text-mist">
              {fileLoading ? ui.loading : copy.selectFile}
            </p>
          ) : (
            <>
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-edge px-4 py-2.5">
                <div className="min-w-0">
                  <p className="code truncate text-chalk">
                    <bdi>{file.path}</bdi>
                  </p>
                  <p className="mt-0.5 text-xs text-mist">
                    {formatBytes(file.size, locale)}
                    {file.lines > 0
                      ? ` · ${fill(copy.lines, { count: formatNumber(file.lines, locale) })}`
                      : ""}
                    {file.language !== "text" ? ` · ${file.language}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {!file.tooBig && !file.binary && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void copyContent()}
                    >
                      {copied ? (
                        <Link2 className="h-3.5 w-3.5 text-go" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? ui.copied : ui.copy}
                    </Button>
                  )}
                  <a
                    href={file.html_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs text-mist border border-edge transition-colors hover:text-chalk"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    GitHub
                  </a>
                </div>
              </header>

              {file.tooBig ? (
                <p className="px-4 py-10 text-center text-sm text-mist">
                  {fill(copy.fileTooBig, {
                    size: formatBytes(file.size, locale),
                  })}
                </p>
              ) : file.binary ? (
                <p className="px-4 py-10 text-center text-sm text-mist">
                  {fill(copy.binaryFile, {
                    size: formatBytes(file.size, locale),
                  })}
                </p>
              ) : (
                <pre
                  dir="ltr"
                  className="code max-h-[32rem] overflow-auto bg-ink2 p-4 leading-relaxed text-chalk"
                >
                  <code>{file.content}</code>
                </pre>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
