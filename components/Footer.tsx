import LocaleLink from "@/components/LocaleLink";
import { Archive, FileArchive, FolderArchive, ShieldCheck } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/Brand";
import { SecretDoor } from "@/components/SecretDoor";
import { getT } from "@/lib/i18n/server";

/**
 * Pied de page global.
 *
 * Un mât : la marque grande, une phrase de clôture, puis les liens réels en
 * trois colonnes sobres et un colophon. Pas de rangée de réseaux sociaux, pas
 * de colonne de mentions inutiles, pas de « tous droits réservés » mis en
 * avant : la ligne légale reste discrète.
 *
 * Il héberge aussi la porte dérobée du panel staff (`SecretDoor`) : le point
 * quasi invisible, tout à droite de la ligne de colophon.
 */
export async function Footer() {
  const { t } = await getT();

  return (
    <footer className="mt-auto border-t border-edge bg-ink2/50">
      <div className="mx-auto max-w-[var(--container-page)] px-[var(--gutter)] py-12 sm:py-14">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_auto]">
          {/* ------------------------------------------------------- le mât */}
          <div className="max-w-sm">
            {/*
 Marque en deux zones : le LOGO ouvre le panel staff (porte
 discrète, sans libellé visible), le NOM ramène à l'accueil.
 L'accès reste vérifié côté serveur : allowlist STAFF_LOGINS puis
 mot de passe du panel.
 */}
            <div className="flex items-center gap-3">
              <LocaleLink
                href="/staff"
                rel="nofollow"
                aria-label={t.footer.reserved}
                title=""
                className="inline-flex text-go transition-opacity duration-150 hover:opacity-70"
              >
                <span className="sr-only">{t.footer.reserved}</span>
                <LogoMark className="h-6 w-6" />
              </LocaleLink>
              <LocaleLink
                href="/"
                aria-label="RepoDrop"
                className="inline-flex"
              >
                <Wordmark className="text-[1.25rem]" />
              </LocaleLink>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-mist">
              {t.footer.tagline}
            </p>
          </div>

          {/* --------------------------------------------------- le sommaire */}
          <div className="grid gap-x-12 gap-y-10 sm:grid-cols-3">
            <FooterCol title={t.footer.productTitle}>
              <FooterLink href="/">{t.footer.home}</FooterLink>
              <FooterLink href="/import">{t.footer.importArchive}</FooterLink>
              <FooterLink href="/#comment">{t.footer.howItWorks}</FooterLink>
              <FooterLink href="/#securite">{t.footer.security}</FooterLink>
              <FooterLink href="/#faq">{t.footer.faq}</FooterLink>
            </FooterCol>

            <FooterCol title={t.footer.formatsTitle}>
              {/* Un format par ligne : le point médian en séparateur
 universel est la ponctuation des pages générées. */}
              <span className="flex items-center gap-2 text-sm text-mist">
                <FileArchive
                  className="h-3.5 w-3.5 shrink-0 text-mist"
                  aria-hidden="true"
                />
                <bdi dir="ltr">.rar</bdi>
              </span>
              <span className="flex items-center gap-2 text-sm text-mist">
                <Archive
                  className="h-3.5 w-3.5 shrink-0 text-mist"
                  aria-hidden="true"
                />
                <bdi dir="ltr">.zip</bdi>
              </span>
              <span className="flex items-start gap-2 text-sm text-mist">
                <FolderArchive
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mist"
                  aria-hidden="true"
                />
                <span className="flex flex-col gap-0.5">
                  <bdi dir="ltr">.tar</bdi>
                  <bdi dir="ltr">.tar.gz</bdi>
                  <bdi dir="ltr">.tgz</bdi>
                </span>
              </span>
            </FooterCol>

            <FooterCol title={t.footer.guaranteesTitle}>
              <span className="flex items-start gap-2 text-sm text-mist">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go"
                  aria-hidden="true"
                />
                {t.footer.guarantee1}
              </span>
              <span className="flex items-start gap-2 text-sm text-mist">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go"
                  aria-hidden="true"
                />
                {t.footer.guarantee2}
              </span>
              <span className="flex items-start gap-2 text-sm text-mist">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-go"
                  aria-hidden="true"
                />
                {t.footer.guarantee3}
              </span>
            </FooterCol>
          </div>
        </div>

        {/* ------------------------------------------------------ colophon */}
        <div className="mt-12 flex flex-col-reverse items-start justify-between gap-4 border-t border-edge pt-6 pb-[env(safe-area-inset-bottom)] text-xs text-faint sm:flex-row sm:items-center">
          <span>
            {t.footer.copyright.replace(
              "{year}",
              String(new Date().getFullYear()),
            )}
          </span>
          <div className="flex items-center gap-4">
            <LocaleLink
              href="/guides"
              className="transition-colors hover:text-chalk"
            >
              {t.guides.guidesTitle}
            </LocaleLink>
            <LocaleLink
              href="/guides"
              className="transition-colors hover:text-chalk"
            >
              {t.home.faqTitle}
            </LocaleLink>
            <LocaleLink
              href="/langues"
              className="transition-colors hover:text-chalk"
            >
              {t.nav.language}
            </LocaleLink>
            {/* Le point à droite ouvre /staff (5 clics). Invisible, volontairement. */}
            <SecretDoor loadingLabel={t.ui.loading} />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <p className="text-sm font-medium text-chalk">{title}</p>
      {children}
    </div>
  );
}

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <LocaleLink
      href={href}
      className="text-sm text-mist transition-colors duration-150 hover:text-chalk"
    >
      {children}
    </LocaleLink>
  );
}
