import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_OG_IMAGE } from "@/lib/seo";

/**
 * Image sociale OpenGraph (1200×630).
 *
 * Elle ne dépend ni de la requête ni de la session : la rendre une fois pour
 * toutes à la compilation (`force-static`) supprime un rendu ImageResponse à
 * chaque passage de crawler (Google, Slack, X, Discord) tout en gardant la même
 * URL stable — les réseaux mettent les aperçus en cache très longtemps, une
 * URL qui change de contenu à chaque requête ne leur sert à rien.
 *
 * `ImageResponse` ne lit pas les variables CSS : l'identité est donc recopiée
 * ici en constantes nommées, une par rôle du système (papier, encre, accent).
 * Ce sont les seules valeurs de couleur du fichier, et elles correspondent
 * exactement aux jetons de `app/globals.css`.
 */
export const dynamic = "force-static";

export const alt = SITE_OG_IMAGE.alt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Rôles du système, alignés sur les jetons de globals.css. */
const PAPER = "#0F1A14"; /* --color-ink */
const PAPER_RAISED = "#1D2A22"; /* --color-panel */
const RULE = "#33453A"; /* --color-edge */
const INK = "#F2F7F0"; /* --color-chalk */
const MUTED = "#A9BBB0"; /* --color-mist */
const LIME = "#C8F135"; /* --color-go */

export default function OpenGraphImage() {
  const formats = [".rar", ".zip", ".tar", ".tar.gz", ".tgz"];

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "64px 72px",
        backgroundColor: PAPER,
        color: INK,
      }}
    >
      {/* Marque et formats lus */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            stroke={LIME}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3.5 13.5v5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5" />
            <path d="M12 3v10" />
            <path d="m8 9 4 4 4-4" />
            <path d="M7 16.5h10" />
          </svg>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: INK,
            }}
          >
            {SITE_NAME}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          {formats.map((ext) => (
            <div
              key={ext}
              style={{
                display: "flex",
                padding: "6px 14px",
                borderRadius: "6px",
                backgroundColor: PAPER_RAISED,
                border: `1px solid ${RULE}`,
                color: MUTED,
                fontSize: "19px",
                fontWeight: 500,
              }}
            >
              {ext}
            </div>
          ))}
        </div>
      </div>

      {/*
 Aucun texte de prose dans la carte : le fichier est rendu une seule
 fois (`force-static`) et ne peut pas être traduit. Le message localisé
 vit dans les balises `og:title` / `og:description` qui l'accompagnent.
 Ici, seule l'identité visuelle parle : les formats lus, en grand, et
 le geste du produit (une archive qui descend dans un dépôt).
 */}
      <div style={{ display: "flex", alignItems: "center", gap: "40px" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            borderRadius: "14px",
            border: `1px solid ${RULE}`,
            backgroundColor: PAPER_RAISED,
            padding: "22px 28px",
            gap: "10px",
          }}
        >
          {formats.map((ext) => (
            <div
              key={ext}
              style={{
                display: "flex",
                fontSize: "44px",
                fontWeight: 500,
                letterSpacing: "-0.02em",
                color: ext === ".zip" ? LIME : INK,
              }}
            >
              {ext}
            </div>
          ))}
        </div>

        {/* Le geste : une flèche, géométrie pure, pas de dessin. */}
        <svg
          width="180"
          height="80"
          viewBox="0 0 180 80"
          fill="none"
          stroke={MUTED}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 40h150" strokeDasharray="6 10" />
          <path d="m142 22 18 18-18 18" stroke={LIME} />
        </svg>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            borderRadius: "14px",
            border: `1px solid ${LIME}`,
            padding: "22px 28px",
            gap: "6px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "30px",
              fontWeight: 600,
              color: LIME,
            }}
          >
            github.com
          </div>
          <div
            style={{ display: "flex", height: "2px", backgroundColor: RULE }}
          />
          <div style={{ display: "flex", fontSize: "22px", color: MUTED }}>
            main
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${RULE}`,
          paddingTop: "22px",
          fontSize: "22px",
          color: MUTED,
        }}
      >
        <span
          style={{
            display: "flex",
            width: "56px",
            height: "4px",
            backgroundColor: LIME,
          }}
        />
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            color: MUTED,
          }}
        >
          {SITE_NAME}
        </span>
      </div>
    </div>,
    { ...size },
  );
}
