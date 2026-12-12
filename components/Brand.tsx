/**
 * Marque RepoDrop.
 *
 * Un glyphe plat, une seule couleur : une caisse de dépôt ouverte et une flèche
 * qui y entre. Pas de tuile dégradée, pas de pastille brillante, pas de lueur
 * derrière le logo — le nom se lit, le signe se retient.
 */
export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* La caisse */}
      <path d="M3.5 13.5v5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5" />
      {/* La flèche qui y entre */}
      <path d="M12 3v10" />
      <path d="m8 9 4 4 4-4" />
      {/* Le trait de fond, seul détail plein : c'est lui qui donne le poids */}
      <path d="M7 16.5h10" />
    </svg>
  );
}

/** Le signe seul, sans fond ni anneau : la couleur vient du parent. */
export function LogoTile({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className={`inline-grid place-items-center ${className}`}>
      <LogoMark className="h-full w-full" />
    </span>
  );
}

/**
 * Marque complète, SANS lien : les pages décident de la cible de chaque partie
 * (l'en-tête fait du logo une porte discrète vers le panel staff).
 *
 * Le nom prend la famille d'affichage à sa graisse basse : une marque qui
 * reprend exactement le texte courant est la marque non dessinée par défaut.
 */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`flex items-center gap-2.5 font-display text-[1.0625rem] font-semibold tracking-[-0.02em] text-chalk ${className}`}
    >
      <LogoMark className="h-[1.375rem] w-[1.375rem] text-go" />
      RepoDrop
    </span>
  );
}

/** Marque GitHub (octocat) — SVG officiel inline. */
export function GitHubIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  );
}
