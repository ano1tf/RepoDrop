"use client";

/**
 * Sécurité du panel : définition / changement / suppression du mot de passe,
 * et verrouillage immédiat de la session courante.
 *
 * Le mot de passe n'est jamais renvoyé par l'API : l'écran n'affiche que son
 * état (défini ou non) et la date du dernier changement.
 */
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocalizedPath } from "@/components/LocaleLink";
import { fill, formatDateTime } from "@/lib/i18n/format";
import type { Dict } from "@/lib/i18n/types";
import type { Locale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

export type StaffSecurityView = {
  passwordSet: boolean;
  source: "panel" | "env" | "none";
  updatedAt: string | null;
};

export function StaffPassword({
  initial,
  locale,
  copy,
}: {
  initial: StaffSecurityView;
  locale: Locale;
  copy: Pick<Dict, "staff" | "errors" | "ui">;
}) {
  const { staff: t, ui, errors } = copy;
  const localize = useLocalizedPath();
  const router = useRouter();
  const [view, setView] = useState(initial);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const needsCurrent = view.passwordSet && view.source === "panel";

  async function save(password: string) {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(localize("/api/staff/security"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current, password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        passwordSet?: boolean;
        updatedAt?: string | null;
      };
      if (!res.ok || !data.ok) {
        setFeedback({
          ok: false,
          text: data.error ?? fill(ui.httpError, { status: res.status }),
        });
        return;
      }
      setView((v) => ({
        ...v,
        passwordSet: data.passwordSet ?? Boolean(password),
        source: password ? "panel" : "none",
        updatedAt: data.updatedAt ?? null,
      }));
      setCurrent("");
      setNext("");
      setConfirm("");
      setFeedback({
        ok: true,
        text: password ? ui.saved : t.passwordRemoved,
      });
    } catch {
      setFeedback({ ok: false, text: ui.offline });
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (next !== confirm) {
      setFeedback({ ok: false, text: t.passwordMismatch });
      return;
    }
    if (next.length < 8) {
      setFeedback({
        ok: false,
        text: errors.PASSWORD_TOO_SHORT,
      });
      return;
    }
    void save(next);
  }

  async function lockNow() {
    setBusy(true);
    try {
      const res = await fetch(localize("/api/staff/unlock"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "lock" }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setFeedback({
          ok: false,
          text: data.error ?? fill(ui.httpError, { status: res.status }),
        });
        return;
      }
      // Le claim est retiré du cookie : /staff redemande le mot de passe.
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: ui.offline });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* ------------------------------------------------- état + changement */}
      <section className="rounded-[var(--radius-card)] bg-panel p-5 border border-edge">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="h-4 w-4 text-grape" />
              {t.panelPassword}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              {t.passwordLead}
            </p>
          </div>
          <Badge variant={view.passwordSet ? "default" : "amber"}>
            {view.passwordSet ? ui.active : ui.inactive}
          </Badge>
        </header>

        <dl className="mt-4 grid gap-2 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-mist">{t.source}</dt>
            <dd className="text-chalk">
              {view.source === "panel"
                ? t.sourcePanel
                : view.source === "env"
                  ? t.sourceEnv
                  : ui.none}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-mist">{t.updated}</dt>
            <dd className="text-chalk">
              {view.updatedAt ? formatDateTime(view.updatedAt, locale) : "—"}
            </dd>
          </div>
        </dl>

        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          {needsCurrent && (
            <Field
              id="sec-current"
              label={t.currentPassword}
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
            />
          )}
          <Field
            id="sec-next"
            label={view.passwordSet ? t.newPassword : t.panelPassword}
            value={next}
            onChange={setNext}
            autoComplete="new-password"
          />
          <Field
            id="sec-confirm"
            label={ui.confirmation}
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
          />

          {feedback && (
            <p
              className={cn(
                "flex items-center gap-2 rounded-[var(--radius-control)] px-3 py-2 text-xs border",
                feedback.ok
                  ? "bg-go/10 text-go border border-go/30"
                  : "bg-danger/10 text-danger border border-danger/30",
              )}
            >
              {feedback.ok ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              {feedback.text}
            </p>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" disabled={busy}>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              {ui.save}
            </Button>

            {view.passwordSet && view.source === "panel" && (
              <button
                type="button"
                disabled={busy || current.length === 0}
                onClick={() => void save("")}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  (busy || current.length === 0) && "opacity-60",
                )}
              >
                <Trash2 className="h-4 w-4" />
                {t.removePassword}
              </button>
            )}
          </div>

          <p className="text-xs leading-relaxed text-faint">
            {errors.PASSWORD_TOO_SHORT}
          </p>
        </form>
      </section>

      {/* -------------------------------------------------- verrou immédiat */}
      <section className="rounded-[var(--radius-card)] bg-panel p-5 border border-edge">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Lock className="h-4 w-4 text-grape" />
          {t.session}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-mist">
          {t.sessionLead}
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => void lockNow()}
          disabled={busy}
        >
          <Lock className="h-4 w-4" />
          {t.lock}
        </Button>
        {!view.passwordSet && (
          <p className="mt-4 rounded-[var(--radius-control)] bg-amber/10 px-3 py-2 text-xs text-amber border border-amber/30">
            {t.noLock}
          </p>
        )}
      </section>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-mist"
      >
        {label}
      </label>
      <Input
        id={id}
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="••••••••"
        autoComplete={autoComplete}
      />
    </div>
  );
}
