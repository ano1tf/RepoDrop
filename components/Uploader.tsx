"use client";

/**
 * Zone de dépôt d'archive : validation locale (extension / poids), upload
 * XHR avec barre de progression, puis redirection vers la page du job.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useLocalizedPath } from "@/components/LocaleLink";
import { Archive, AlertTriangle, UploadCloud, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { fill, formatPercent } from "@/lib/i18n/format";
import { takePendingFile } from "@/lib/pending-import";
import type { Dict } from "@/lib/i18n/types";

interface Props {
  maxLabel: string;
  extractLabel: string;
  /**
   * Poids maximal accepté, en octets (`config.limits.maxUploadBytes`).
   * Contrôlé **avant** l'envoi : inutile de faire monter 300 Mo pour récolter
   * un 413 après plusieurs minutes de transfert.
   */
  maxBytes: number;
  locale: string;
  /** Chaînes de la section `uploader` du dictionnaire courant. */
  t: Dict["uploader"];
}

const OK_EXT = /\.(rar|zip|tar|tar\.gz|tar\.z|tgz|tpz)$/i;

export function Uploader({
  maxLabel,
  extractLabel,
  maxBytes,
  locale,
  t: strings,
}: Props) {
  const router = useRouter();
  const localize = useLocalizedPath();
  /*
   * Les chaînes viennent d'un objet recréé à chaque rendu serveur : on les
   * fige dans une ref pour que `send` garde une identité stable (sinon le
   * `useCallback` se recrée à chaque rendu et le gestionnaire de dépôt avec).
   */
  const tRef = useRef(strings);
  tRef.current = strings;
  const inputRef = useRef<HTMLInputElement>(null);
  /**
   * Requête en cours. Garder la référence est ce qui rend l'annulation
   * possible : `XMLHttpRequest` n'est pas pilotable autrement.
   */
  const xhrRef = useRef<XMLHttpRequest | null>(null);
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const send = useCallback(
    (file: File) => {
      if (xhrRef.current) return;
      setError(null);
      if (!OK_EXT.test(file.name)) {
        setError(tRef.current.errorFormat);
        return;
      }
      if (file.size === 0) {
        setError(tRef.current.errorEmpty);
        return;
      }
      /*
       * Même règle que le serveur (`MAX_UPLOAD_MB`), mais annoncée tout de
       * suite : le fichier ne quitte pas le navigateur, l'utilisateur n'attend
       * pas la fin d'un transfert perdu d'avance.
       */
      if (file.size > maxBytes) {
        setError(fill(tRef.current.errorTooLarge, { max: maxLabel }));
        return;
      }

      const form = new FormData();
      form.append("file", file, file.name);

      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;
      xhr.open("POST", localize("/api/upload"));
      xhr.responseType = "json";
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && e.total > 0)
          setProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        xhrRef.current = null;
        setProgress(null);
        if (xhr.status === 202 && xhr.response?.id) {
          router.push(localize(`/jobs/${xhr.response.id}`));
          return;
        }
        setError(
          xhr.response?.error ??
            (xhr.status === 413
              ? fill(tRef.current.errorTooLarge, { max: maxLabel })
              : fill(tRef.current.errorHttp, { status: xhr.status })),
        );
      };
      xhr.onerror = () => {
        xhrRef.current = null;
        setProgress(null);
        setError(tRef.current.errorNetwork);
      };
      /*
       * Annulation volontaire : on ne signale pas d'erreur (l'utilisateur
       * sait ce qu'il a fait), on rend simplement la zone de dépôt.
       */
      xhr.onabort = () => {
        xhrRef.current = null;
        setProgress(null);
      };
      setProgress(0);
      xhr.send(form);
    },
    [maxBytes, maxLabel, router, localize],
  );

  /** Interrompt l'envoi en cours et revient à la zone de dépôt. */
  const cancel = useCallback(() => {
    const xhr = xhrRef.current;
    xhrRef.current = null;
    setProgress(null);
    // `abort()` peut être appelé après coup : le garde évite un état incohérent.
    if (xhr && xhr.readyState !== XMLHttpRequest.DONE) xhr.abort();
  }, []);

  /*
   * Relais depuis la landing : si un `.zip` a été déposé dans la démo `/`
   * avant le clic sur « Importer une archive » (ou un aller-retour OAuth),
   * il patiente dans IndexedDB. On le relit ici — l'opération le supprime —
   * puis on lance l'envoi comme s'il venait d'être glissé. La lecture et la
   * suppression sont atomiques : pas de double envoi en StrictMode.
   */
  useEffect(() => {
    let cancelled = false;
    void takePendingFile().then((file) => {
      if (!cancelled && file) send(file);
    });
    return () => {
      cancelled = true;
    };
  }, [send]);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (progress !== null) return;
    const file = e.dataTransfer.files?.[0];
    if (file) send(file);
  };

  const uploading = progress !== null;

  return (
    <div className="animate-fade-up">
      <div
        role={uploading ? undefined : "button"}
        tabIndex={uploading ? undefined : 0}
        aria-label={uploading ? undefined : strings.dropLabel}
        onClick={() => !uploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !uploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          if (!uploading) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        className={cn(
          /*
           * La zone de dépôt n'est pas un rectangle pointillé : c'est une
           * surface pleine, un puits posé dans la carte, avec un filet qui
           * s'allume au survol et au survol de fichier. Le pointillé, lui, est
           * réservé à l'état « un fichier est au-dessus » — il ne sert qu'une
           * fois, quand il veut dire quelque chose.
           */
          "dropzone group relative flex min-h-[21rem] cursor-pointer flex-col items-center justify-center gap-6 p-8 text-center sm:p-10",
          "outline-none transition-colors duration-200 ease-out",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go",
          drag && "border border-go bg-go/[0.06]",
          uploading && "cursor-default",
        )}
      >
        {/* Le pointillé n'apparaît que pendant le survol d'un fichier. */}
        {drag && !uploading && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-2 rounded-[var(--radius-panel)] border border-dashed border-go/60 animate-fade-in"
          />
        )}

        <input
          ref={inputRef}
          type="file"
          accept=".rar,.zip,.tar,.tar.gz,.tgz,.tar.z,.tpz,application/x-rar-compressed,application/zip,application/x-tar,application/gzip"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) send(f);
            e.target.value = "";
          }}
        />

        {uploading ? (
          <div className="w-full max-w-sm">
            <div className="mb-4 flex items-center justify-center gap-2 text-sm text-chalk">
              <UploadCloud className="h-4 w-4 text-go" aria-hidden="true" />
              {fill(strings.uploading, {
                progress: formatPercent(progress, locale),
              })}
            </div>

            {/* La jauge : une piste posée, un remplissage citron, chiffres tabulaires. */}
            <div
              role="progressbar"
              aria-label={strings.progressLabel}
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuetext={formatPercent(progress, locale)}
              className="h-1.5 w-full overflow-hidden rounded-full bg-panel2"
            >
              <div
                className="h-full w-full origin-left rounded-full bg-go transition-transform duration-200 ease-out rtl:origin-right"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-faint">
              {strings.keepOpen}
            </p>

            {/* Sortie de secours : un 200 Mo sur une connexion lente, c'est long. */}
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  cancel();
                }}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-edge px-4 text-sm font-medium text-chalk transition-colors duration-150 hover:border-edge2 hover:bg-panel2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-go"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                {strings.cancel}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/*
 La caisse : un médaillon plat qui dessine le geste (une archive
 qui tombe). Au survol du fichier, il passe au citron et le
 contenu s'incline vers la zone de dépôt.
 */}
            <Archive
              aria-hidden="true"
              strokeWidth={1.4}
              className={cn(
                "h-9 w-9 transition-colors duration-200",
                drag ? "text-go" : "text-mist group-hover:text-chalk",
              )}
            />

            <div className="max-w-md">
              <p className="font-display text-lg font-medium text-chalk">
                {strings.dropHint}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-mist">
                {fill(strings.formatsHint, {
                  max: maxLabel,
                  extract: extractLabel,
                })}
              </p>
            </div>

            {/* L'invite au clic : un contrôle, pas un second bouton plein. */}
            <span className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-control)] border border-edge bg-panel px-4 text-sm font-medium text-chalk transition-colors duration-150 group-hover:border-go/60">
              <UploadCloud className="h-4 w-4 text-go" aria-hidden="true" />
              {strings.chooseFile}
            </span>
          </>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-[var(--radius-panel)] border border-danger/40 bg-danger/10 p-3.5 text-sm leading-relaxed text-danger animate-fade-in"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
