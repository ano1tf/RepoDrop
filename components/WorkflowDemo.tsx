"use client";

/**
 * Démonstration « archive → dépôt », **interactive**.
 *
 * Ce que la démo fait
 * -------------------
 * - Elle **reçoit** un `.zip` : glissé-déposé ou choisi via le bouton.
 * - Elle lit **uniquement l'index de l'archive** (le répertoire central du
 * ZIP), dans le navigateur : la liste des fichiers s'affiche, le contenu
 * n'est jamais décompressé et **rien n'est envoyé au serveur**.
 * - Elle anime la préparation de l’aperçu local (barre de progression).
 * - Cliquer sur « Pousser sur GitHub » conduit à l’import après connexion.
 * Le dépôt et la branche restent à choisir avant l’envoi vers GitHub.
 *
 * Architecture
 * ------------
 * - **Client Component** : l'interactivité est ici, pas dans le reste de la
 * landing. Les Server Components environnants (hero, FAQ…) ne sont pas
 * affectés.
 * - **Props minimales** : le composant ne reçoit que les ~28 chaînes
 * réellement affichées (`components/workflow-demo/copy.ts`), pas le
 * dictionnaire complet — un Client Component sérialise ses props dans le
 * payload RSC.
 * - **GSAP vit ailleurs** : `WorkflowDemoMotion` (client) charge
 * `components/workflow-demo/timeline.ts` en import dynamique ; la
 * chorégraphie n'est pas dans le bundle initial.
 * - **Rendu SSR complet** : sans JavaScript (ou avec `prefers-reduced-motion`)
 * la démo reste l'illustration statique d'origine, jamais un squelette
 * vide. Le balisage est déjà dans son état final.
 * - **Accessibilité** : la zone de dépôt a une alternative clavier (champ
 * `<input type="file">` réel), la modale est un `dialog` modal, et la
 * légende `sr-only` décrit la séquence aux lecteurs d'écran.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  FileArchive,
  FileCode2,
  FileJson2,
  FolderArchive,
  GitBranch,
  Info,
  Loader2,
  Rocket,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";
import { WorkflowDemoMotion } from "@/components/WorkflowDemoMotion";
import { ConnectModal } from "@/components/workflow-demo/ConnectModal";
import type { DemoCopy } from "@/components/workflow-demo/copy";
import { DEMO_INTERACT_EVENT } from "@/components/workflow-demo/events";
import { readZipIndex, type ZipEntry } from "@/lib/zip-index";
import { savePendingFile } from "@/lib/pending-import";
import { demoRepository } from "@/lib/demo-repo";
import {
  fill,
  formatBytes,
  formatNumber,
  formatPercent,
} from "@/lib/i18n/format";
import { cn } from "@/lib/utils";
import { useLocalizedPath } from "@/components/LocaleLink";

/** Id du panneau animé : le wrapper client le retrouve sans ref partagée. */
const DEMO_ID = "workflow-demo";

/** Étapes de l'aperçu interactif. */
type Phase = "idle" | "reading" | "previewing" | "ready" | "error";

export function WorkflowDemo({
  copy,
  locale,
  authenticated = false,
  maxBytes,
}: {
  copy: DemoCopy;
  locale: string;
  /**
   * Visiteur connecté : le bouton « pousser » mène directement à `/import`
   * (l'archive est relayée via IndexedDB). Sinon, la modale « Connecter
   * GitHub » s'ouvre — c'est la conversion attendue.
   */
  authenticated?: boolean;
  /**
   * Poids maximal accepté pour une archive (`config.limits.maxUploadBytes`).
   *
   * Passé par le serveur : un Client Component ne peut pas importer
   * `lib/config` (qui lit `process.env` et `node:crypto`) sans embarquer du
   * code serveur dans le bundle. Absent (tests, intégrations tierces) : pas
   * de contrôle local, le serveur reste seul juge.
   */
  maxBytes?: number;
}) {
  const localize = useLocalizedPath();
  const [phase, setPhase] = useState<Phase>("idle");
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [entries, setEntries] = useState<ZipEntry[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  /** Profondeur d'imbrication des `dragenter` : évite le clignotement. */
  const dragDepth = useRef(0);

  /* ------------------------------------------------------------- fichier */

  const loadFile = useCallback(
    async (file: File) => {
      setError(null);
      setEntries([]);
      setProgress(0);
      setFileName(file.name);
      setFileSize(file.size);

      // L'illustration laisse la place à l'archive réelle.
      document
        .getElementById(DEMO_ID)
        ?.dispatchEvent(new CustomEvent(DEMO_INTERACT_EVENT));

      if (!file.name.toLowerCase().endsWith(".zip")) {
        setPhase("error");
        setError(copy.dropError);
        return;
      }

      /*
       * Contrôle **avant** lecture : inutile de parcourir le répertoire
       * central d'une archive que le serveur refusera de toute façon. Le
       * message annonce la limite réelle, formatée dans la langue de la page.
       */
      if (maxBytes !== undefined && file.size > maxBytes) {
        setPhase("error");
        setError(
          fill(copy.dropTooLarge, { max: formatBytes(maxBytes, locale) }),
        );
        return;
      }

      setPhase("reading");
      try {
        // Lecture **locale** : seul l'index de l'archive est lu.
        const list = await readZipIndex(file);
        setEntries(list);
        setPhase("previewing");

        /*
         * Relais pour /import, **après** une lecture réussie : si le visiteur
         * part se connecter (ou clique « pousser »), l'archive l'attend côté
         * import. Seule la page /import envoie l’archive au serveur pour
         * préparer l’aperçu, avant le choix du dépôt et le push vers GitHub.
         *
         * Pourquoi si tard ? Une archive illisible (ou trop grosse) ne doit
         * pas être rangée dans IndexedDB : `/import` la relancerait, l'envoi
         * échouerait côté serveur, et le visiteur perdrait son fichier sans
         * comprendre. On ne met en attente que ce que l'on sait exploitable.
         */
        void savePendingFile(file);
      } catch {
        setPhase("error");
        setError(copy.readError);
      }
    },
    [copy.dropError, copy.dropTooLarge, copy.readError, locale, maxBytes],
  );

  /* ------------------------------------------------ animation d’aperçu --- */
  /* Transition vers l’aperçu local : seul l’index est lu, pas le contenu.
 L’extraction a lieu sur le serveur, après connexion et envoi. */
  useEffect(() => {
    if (phase !== "previewing") return;
    const timer = setInterval(() => {
      setProgress((p) => Math.min(100, p + 4 + Math.round(Math.random() * 9)));
    }, 70);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "previewing" && progress >= 100) setPhase("ready");
  }, [phase, progress]);

  /* ------------------------------------------------------ glisser-déposer */

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  };

  const onDragOver = (e: React.DragEvent) => {
    // Sans `preventDefault`, le navigateur refuse le dépôt.
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void loadFile(file);
  };

  /** Ouvre le sélecteur de fichiers (bouton « ou choisissez un fichier »). */
  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const reset = useCallback(() => {
    setPhase("idle");
    setEntries([]);
    setProgress(0);
    setError(null);
    setFileName(null);
    setFileSize(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  /* ------------------------------------------------------- rendu ---------- */

  const exampleRepo = demoRepository(copy.mockFile);
  const ready = phase === "ready";
  const fileCount = entries.filter((e) => !e.isDirectory).length;
  const readyMeta = fill(copy.readyMeta, {
    count: formatNumber(fileCount, locale),
  });

  const displayName = fileName ?? copy.mockFile;
  const size = formatBytes(fileSize ?? Math.round(18.4 * 1024 ** 2), locale);
  const displayMeta =
    fileSize === null || phase === "previewing" || ready
      ? fill(copy.archiveMeta, {
          size,
          count: formatNumber(fileSize === null ? 1284 : fileCount, locale),
        })
      : size;
  const progressLabel = formatPercent(progress, locale);

  return (
    <section aria-labelledby="workflow-demo-title" className="w-full">
      <div
        id={DEMO_ID}
        data-wd="panel"
        className="panel relative overflow-hidden shadow-raised"
      >
        <div className="relative p-4 sm:p-5">
          {/* ------------------------------------------------------- en-tête */}
          <h3
            id="workflow-demo-title"
            data-wd-intro
            className="max-w-lg font-display text-title font-medium leading-snug text-chalk"
          >
            {copy.title} <span className="text-mist">{copy.titleAccent}</span>
          </h3>
          <p
            data-wd-intro
            className="mt-1.5 max-w-xl text-sm leading-relaxed text-mist"
          >
            {copy.lead}
          </p>
          <p
            data-wd-intro
            className="mt-2 inline-flex items-center gap-1.5 text-xs text-faint"
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-go"
              aria-hidden="true"
            />
            {copy.noAccount}
          </p>

          {/* --------------------------------------------------- étapes 1→3 */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
            <DemoCard step={formatNumber(1, locale)} label={copy.step1}>
              {/* Carte 1 : la zone de dépôt. */}
              <div
                data-wd="archive-card"
                onDragEnter={onDragEnter}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                className={cn(
                  "relative rounded-[var(--radius-panel)] border border-edge bg-ink2 p-2.5 transition-colors",
                  dragging && "border border-go/70 bg-go/[0.06]",
                )}
              >
                {/* Halo de dépôt : superposition, jamais un changement de
 structure (GSAP anime la bordure de cette carte). */}
                {dragging && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[var(--radius-panel)] border-2 border-dashed border-go/70"
                  />
                )}

                <div className="flex items-center gap-2">
                  <span
                    data-wd="archive"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-[var(--radius-tag)] bg-amber/10 text-amber border border-amber/30 [will-change:transform]"
                  >
                    <FileArchive
                      data-wd="archive-icon"
                      className="h-4 w-4"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      data-wd="archive-name"
                      className="code truncate text-chalk"
                      title={displayName}
                    >
                      <bdi>{displayName}</bdi>
                    </p>
                    <p
                      data-wd="archive-meta"
                      className="mt-0.5 truncate text-[text-3xs] text-mist"
                    >
                      {displayMeta}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-[var(--radius-tag)] border border-edge bg-panel px-1.5 py-0.5 text-[text-3xs] font-medium text-faint">
                    {copy.localBadge}
                  </span>
                </div>

                {/* ------------------------------------------- état de l'aperçu */}
                <div className="mt-2">
                  {phase === "idle" && (
                    <DropHint copy={copy} onBrowse={openPicker} />
                  )}

                  {phase === "reading" && (
                    <p className="flex items-center gap-1.5 text-xs text-mist">
                      <Loader2
                        className="h-3 w-3 animate-spin text-mist"
                        aria-hidden="true"
                      />
                      {copy.reading}
                    </p>
                  )}

                  {phase === "previewing" && (
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[text-3xs] text-mist">
                        <span>{copy.preparing}</span>
                        <span className="tabular">{progressLabel}</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={copy.preparing}
                        aria-valuetext={progressLabel}
                        aria-valuenow={progress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-panel2"
                      >
                        <div
                          className="h-full w-full origin-left rounded-full bg-go transition-transform duration-100 rtl:origin-right ease-linear"
                          style={{ transform: `scaleX(${progress / 100})` }}
                        />
                      </div>
                    </div>
                  )}

                  {phase === "ready" && (
                    <p className="flex items-center gap-1.5 text-xs text-go">
                      <Check
                        className="h-3 w-3 shrink-0"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                      <span className="truncate">{copy.ready}</span>
                    </p>
                  )}

                  {phase === "error" && (
                    <p
                      role="alert"
                      className="text-xs leading-snug text-danger"
                    >
                      {error ?? copy.dropError}
                    </p>
                  )}

                  {/* Les premiers fichiers de l'archive : la preuve que
 l'index a bien été lu, localement. */}
                  {entries.length > 0 && (
                    <ul className="code mt-1.5 max-h-16 space-y-0.5 overflow-y-auto text-faint">
                      {entries.slice(0, 8).map((e) => (
                        <li key={e.name} className="truncate">
                          <bdi>{e.name}</bdi>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/*
 Champ réel : masqué (il ne doit pas apparaître dans la
 mise en page), mais activable par le bouton ci-dessus —
 c'est lui qui donne l'accès clavier et les lecteurs d'écran.
 */}
                <input
                  ref={inputRef}
                  id={DROP_INPUT_ID}
                  type="file"
                  accept=".zip,application/zip"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    // On repart d'un état propre ; le champ est vidé pour
                    // que le même fichier puisse être re-sélectionné.
                    reset();
                    if (file) void loadFile(file);
                  }}
                />
              </div>
            </DemoCard>

            <DemoCard step={formatNumber(2, locale)} label={copy.step2}>
              <div className="rounded-[var(--radius-panel)] border border-edge bg-ink2 p-2.5">
                <div
                  className="flex h-8 items-end gap-[3px]"
                  aria-hidden="true"
                >
                  {[38, 62, 46, 78, 55, 88, 70, 95, 60, 84, 48, 72].map(
                    (h, i) => (
                      <span
                        key={i}
                        data-wd="bar"
                        className="w-full origin-bottom rounded-sm bg-go/75"
                        style={{ height: `${Math.round(h / 3.4)}px` }}
                      />
                    ),
                  )}
                </div>
                <p className="mt-1 flex items-center gap-1 truncate text-[text-3xs] text-go">
                  <Check
                    data-wd="scan-check"
                    className="h-2.5 w-2.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span data-wd="scan-label" className="truncate">
                    {copy.scan}
                  </span>
                </p>
              </div>
            </DemoCard>

            <DemoCard step={formatNumber(3, locale)} label={copy.step3}>
              <div className="code rounded-[var(--radius-panel)] border border-edge bg-ink2 p-2.5 leading-5">
                <RepoLine name="src/" depth={0} dir />
                <RepoLine name="index.ts" depth={1} />
                <RepoLine name="package.json" depth={0} />
              </div>
            </DemoCard>
          </div>

          {/* Réassurance : l'archive ne quitte pas le navigateur. */}
          <p
            data-wd-intro
            className="mt-3 flex items-center gap-1.5 text-xs leading-snug text-mist"
          >
            <Info className="h-3 w-3 shrink-0 text-faint" aria-hidden="true" />
            <span>{copy.localNote}</span>
          </p>

          {/* Rail : se remplit au passage de la comète (trait + traînée + point). */}
          <div aria-hidden="true" className="relative mt-3 h-2">
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-edge" />
            <span
              data-wd="rail-fill"
              className="absolute inset-x-0 top-1/2 h-px origin-left -translate-y-1/2 bg-go rtl:origin-right"
            />
            <span data-wd="comet" className="absolute inset-0">
              <span
                data-wd="trail"
                className="absolute top-1/2 h-[2px] w-16 origin-right -translate-x-full -translate-y-1/2 scale-x-0 rounded-full bg-go/50 rtl:origin-left rtl:translate-x-0"
              />
              <span
                data-wd="dot"
                className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-go"
              />
            </span>
          </div>

          {/* ------------------------------------------------------- résultat */}
          <div
            data-wd="result"
            className="relative mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 overflow-hidden rounded-[var(--radius-panel)] border border-edge bg-panel2 px-3 py-2"
          >
            <span
              data-wd="result-check"
              aria-hidden="true"
              className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-go text-onaccent"
            >
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>

            {ready ? (
              <>
                <span className="truncate text-xs font-medium text-go">
                  {copy.ready}
                </span>
                <span className="code min-w-0 truncate text-mist">
                  {readyMeta}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (authenticated)
                      window.location.assign(localize("/import"));
                    else setModalOpen(true);
                  }}
                  className="ms-auto inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-panel)] bg-go px-2.5 py-1.5 text-xs font-medium text-onaccent transition-colors hover:bg-godeep"
                >
                  <Rocket className="h-3 w-3" aria-hidden="true" />
                  {copy.pushCta}
                </button>
              </>
            ) : (
              <>
                <span
                  dir="ltr"
                  className="code inline-flex min-w-0 items-center"
                >
                  <span className="shrink-0 text-mist">{`github.com/${exampleRepo.owner}/`}</span>
                  <span className="truncate font-medium text-go">
                    {exampleRepo.name}
                  </span>
                </span>
                <span className="flex items-center gap-1 text-xs text-mist">
                  <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{copy.pushed}</span>
                </span>
              </>
            )}

            {/* Le bandeau gagne sa surface au verdict : plus de reflet ni de
 balayage, seulement une teinte de succès qui gagne en opacité. */}
            <span
              data-wd="result-shine"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[var(--radius-panel)] bg-go/[0.06] opacity-0"
            />
          </div>

          <p className="sr-only">
            {copy.step1} → {copy.step2} → {copy.step3}. {copy.pushed}{" "}
            {copy.localNote}
          </p>
        </div>
      </div>

      <WorkflowDemoMotion targetId={DEMO_ID} />

      {modalOpen && (
        <ConnectModal
          title={copy.connectTitle}
          body={copy.connectBody}
          note={copy.connectNote}
          cta={copy.connectCta}
          later={copy.connectLater}
          href="/login"
          onClose={() => setModalOpen(false)}
        />
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ briques */

/** Id du champ de sélection de fichier (libellé + `<label for>`). */
const DROP_INPUT_ID = "demo-zip-input";

/**
 * Invite au dépôt + alternative clavier.
 *
 * Le bouton déclenche le vrai `<input type="file">` : clic, clavier et
 * lecteurs d'écran passent par le même chemin, et le champ reste invisible.
 */
function DropHint({
  copy,
  onBrowse,
}: {
  copy: DemoCopy;
  onBrowse: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 py-1 text-center">
      <p className="flex items-center gap-1.5 text-xs leading-snug text-mist">
        <UploadCloud
          className="h-3 w-3 shrink-0 text-go/80"
          aria-hidden="true"
        />
        <span className="min-w-0">{copy.dropHint}</span>
      </p>
      {/*
 CTA primaire, centré : c'est l'appel à l'action principal de la démo
 (et de la landing). Il ouvre le vrai `<input type="file">` masqué —
 clic, clavier et lecteurs d'écran passent par le même chemin.
 */}
      <button
        type="button"
        onClick={onBrowse}
        className="mt-0.5 inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-panel)] bg-go px-3 py-2 text-xs font-medium text-onaccent transition-colors hover:bg-godeep focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go"
      >
        <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
        {copy.dropCta}
      </button>
      <span className="text-[text-3xs] leading-snug text-faint">
        {copy.dropBrowse}
      </span>
    </div>
  );
}

/**
 * Carte d'étape : numéro, libellé, visuel.
 *
 * Le halo est visible par défaut — c'est l'état « statique » (sans JS ou en
 * `prefers-reduced-motion`). GSAP l'éteint puis le rallume au bon moment.
 */
function DemoCard({
  step,
  label,
  children,
}: {
  step: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-wd="step"
      className="relative flex flex-col rounded-[var(--radius-panel)] bg-ink2 p-2.5 border border-edge"
    >
      <span
        data-wd="halo"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[var(--radius-panel)] border border-go/50 opacity-0"
      />
      <div className="relative mb-1.5 flex items-center gap-1.5">
        <span className="code grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border border-edge bg-ink text-[0.5625rem] text-faint">
          {step}
        </span>
        <span className="truncate text-xs font-medium text-chalk">{label}</span>
      </div>
      <div className="relative flex-1">{children}</div>
    </div>
  );
}

/** Ligne de l'arborescence simulée : GSAP les révèle et coche en cascade. */
function RepoLine({
  name,
  depth,
  dir,
}: {
  name: string;
  depth: number;
  dir?: boolean;
}) {
  const Icon = dir
    ? FolderArchive
    : name.endsWith(".json")
      ? FileJson2
      : FileCode2;

  return (
    <div data-wd="line" className="flex items-center gap-1">
      <Icon
        aria-hidden="true"
        className={cn(
          "h-2.5 w-2.5 shrink-0",
          dir
            ? "text-chalk"
            : name.endsWith(".json")
              ? "text-amber/80"
              : "text-faint",
        )}
      />
      <span
        className={cn("truncate", dir ? "text-chalk" : "text-mist")}
        style={{ paddingInlineStart: depth * 6 }}
      >
        {name}
      </span>
      <Check
        data-wd="line-check"
        aria-hidden="true"
        className="ms-auto h-2.5 w-2.5 shrink-0 text-go/70"
        strokeWidth={2.5}
      />
    </div>
  );
}
