import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Garde-fou sur les fichiers de marque servis au navigateur.
 *
 * Les icônes raster de ce dépôt étaient des aplats bleu/rouge/magenta sans
 * rapport avec la charte. Personne ne les regarde dans un diff, donc elles ont
 * traversé la refonte intactes, et c'est une icône violette qui s'installait sur
 * un téléphone. Ce test lit les octets des PNG et vérifie qu'ils sont bien
 * *dans* la palette : il échouera si un fichier de remplacement réintroduit une
 * couleur étrangère.
 *
 * Il ne juge pas le dessin (impossible sans rendu) : uniquement les couleurs.
 */

const root = fileURLToPath(new URL("../", import.meta.url));

/** Jetons de `app/globals.css`, en sRGB. */
const PAPER = [0x0f, 0x1a, 0x14];
const LIME = [0xc8, 0xf1, 0x35];
const RULE = [0x33, 0x45, 0x3a];

type Rgba = [number, number, number, number];

/** Décode un PNG RGBA 8 bits non entrelacé (le seul format que produit le script). */
function decodePng(path: string): {
  width: number;
  height: number;
  pixels: Rgba[];
} {
  const data = readFileSync(path);
  expect(data.subarray(0, 8)).toEqual(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );

  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat: Buffer[] = [];

  while (offset < data.length) {
    const length = data.readUInt32BE(offset);
    const kind = data.subarray(offset + 4, offset + 8).toString("latin1");
    const body = data.subarray(offset + 8, offset + 8 + length);
    if (kind === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      colorType = body[9];
      expect(body[8]).toBe(8); // profondeur
      expect(body[12]).toBe(0); // pas d'entrelacement
    } else if (kind === "IDAT") {
      idat.push(Buffer.from(body));
    }
    offset += 12 + length;
  }

  expect(colorType).toBe(6); // RGBA

  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * 4;
  const pixels: Rgba[] = [];
  let previous = Buffer.alloc(stride);

  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const line = Buffer.from(
      raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)),
    );
    for (let x = 0; x < stride; x += 1) {
      const a = x >= 4 ? line[x - 4] : 0;
      const b = previous[x];
      const c = x >= 4 ? previous[x - 4] : 0;
      if (filter === 1) line[x] = (line[x] + a) & 0xff;
      else if (filter === 2) line[x] = (line[x] + b) & 0xff;
      else if (filter === 3) line[x] = (line[x] + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        line[x] = (line[x] + predictor) & 0xff;
      }
      // Filtre hors bornes : le fichier n'est pas ce que le script produit.
      if (filter > 4)
        throw new Error(`${path}: filtre PNG inconnu (${filter})`);
    }
    for (let x = 0; x < width; x += 1) {
      pixels.push([
        line[x * 4],
        line[x * 4 + 1],
        line[x * 4 + 2],
        line[x * 4 + 3],
      ]);
    }
    previous = line;
  }

  return { width, height, pixels };
}

/**
 * Une couleur est-elle un mélange de deux jetons adjacents ?
 *
 * Avec de l'anticrénelage, un pixel de bord n'est ni du papier ni du citron
 * vert : c'est un point du segment qui les joint. On mesure donc la distance
 * au segment (papier↔citron, papier↔filet) plutôt qu'aux extrémités. Une teinte
 * étrangère — le violet d'une icône de remplacement — est loin des deux.
 */
function isBrandBlend(rgba: Rgba): boolean {
  const [r, g, b, a] = rgba;
  if (a === 0) return true; // coin transparent des icônes PWA
  const p = [r, g, b];

  const distanceToSegment = (from: number[], to: number[]) => {
    const ab = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
    const ap = [p[0] - from[0], p[1] - from[1], p[2] - from[2]];
    const length2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
    const t = Math.max(
      0,
      Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / length2),
    );
    const dx = ap[0] - t * ab[0];
    const dy = ap[1] - t * ab[1];
    const dz = ap[2] - t * ab[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  };

  return (
    distanceToSegment(PAPER, LIME) <= 10 || distanceToSegment(PAPER, RULE) <= 10
  );
}

const icons = [
  ["public/icons/icon-192.png", 192],
  ["public/icons/icon-512.png", 512],
  ["public/icons/icon-maskable-512.png", 512],
  ["app/apple-icon.png", 180],
] as const;

describe("icônes de marque", () => {
  it("app/icon.svg porte la palette de la charte", () => {
    const svg = readFileSync(`${root}app/icon.svg`, "utf8");
    expect(svg).toContain("#0F1A14"); // le pin
    expect(svg).toContain("#C8F135"); // le citron vert
    // Aucune teinte des icônes de remplacement qui ont survécu à la refonte.
    expect(svg.toLowerCase()).not.toMatch(/#0a0d14|#34d399|#232a3b/);
  });

  it.each(icons)(
    "%s est carré, opaque au centre et dans la palette",
    (path, size) => {
      const { width, height, pixels } = decodePng(`${root}${path}`);
      expect(width).toBe(size);
      expect(height).toBe(size);

      const centre = pixels[(size / 2) * size + Math.floor(size / 2)];
      expect(centre[3]).toBe(255); // un centre transparent = icône vide

      const offBrand = pixels.filter((p) => !isBrandBlend(p));
      // Les bords anticrénelés sont des mélanges des deux jetons : tolérance d'un
      // demi pour cent, pas plus.
      expect(offBrand.length / pixels.length).toBeLessThan(0.005);
    },
  );

  it("le maskable garde sa marge de sécurité", () => {
    const { width, pixels } = decodePng(
      `${root}public/icons/icon-maskable-512.png`,
    );
    // 12,5 % de marge : le coin haut-gauche de la zone utile est du papier.
    const corner =
      pixels[Math.floor(width * 0.05) * width + Math.floor(width * 0.05)];
    expect(corner.slice(0, 3)).toEqual(PAPER);
  });
});
