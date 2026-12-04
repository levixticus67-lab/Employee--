import type { Product } from "@workspace/api-client-react";
import {
  Apple,
  Coffee,
  Droplets,
  Flame,
  Flower2,
  Leaf,
  Sun,
  Sparkles,
  Sprout,
  TreePine,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";

export type ScentFamily = {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  icon: LucideIcon;
  accent: string;
};

export const SCENT_FAMILIES: ScentFamily[] = [
  {
    id: "floral",
    name: "Floral",
    description: "Petal-soft, radiant, and romantic",
    keywords: ["rose", "jasmine", "peony", "lily", "iris", "violet", "lotus", "orange blossom", "neroli", "tuberose", "heliotrope"],
    icon: Flower2,
    accent: "text-rose-300 bg-rose-300/10",
  },
  {
    id: "citrus",
    name: "Citrus",
    description: "Bright, sparkling, and uplifting",
    keywords: ["bergamot", "lemon", "mandarin", "orange", "grapefruit", "lime", "yuzu", "petitgrain", "citron", "citrus"],
    icon: Sun,
    accent: "text-amber-300 bg-amber-300/10",
  },
  {
    id: "woody",
    name: "Woody",
    description: "Smooth woods with depth and warmth",
    keywords: ["sandalwood", "cedar", "oud", "agarwood", "patchouli", "driftwood", "vetiver", "guaiac", "wood"],
    icon: TreePine,
    accent: "text-orange-200 bg-orange-200/10",
  },
  {
    id: "amber",
    name: "Amber",
    description: "Resinous, golden, and enveloping",
    keywords: ["amber", "vanilla", "benzoin", "labdanum", "tonka", "resin", "myrrh", "incense", "honey"],
    icon: Flame,
    accent: "text-yellow-200 bg-yellow-200/10",
  },
  {
    id: "fresh-aquatic",
    name: "Fresh & Aquatic",
    description: "Clean air, cool water, and open space",
    keywords: ["sea salt", "white tea", "green tea", "marine", "aquatic", "mint", "ozonic", "watery", "ocean"],
    icon: Waves,
    accent: "text-cyan-200 bg-cyan-200/10",
  },
  {
    id: "fruity",
    name: "Fruity",
    description: "Juicy, luminous, and playful",
    keywords: ["pear", "apple", "peach", "berry", "plum", "fig", "blackcurrant", "raspberry", "fruit"],
    icon: Apple,
    accent: "text-pink-300 bg-pink-300/10",
  },
  {
    id: "gourmand",
    name: "Gourmand",
    description: "Comforting notes with a delicious edge",
    keywords: ["vanilla", "chocolate", "caramel", "coffee", "almond", "tonka", "honey", "praline", "cacao"],
    icon: Coffee,
    accent: "text-yellow-100 bg-yellow-100/10",
  },
  {
    id: "aromatic",
    name: "Aromatic",
    description: "Herbs and greens with a crisp character",
    keywords: ["lavender", "sage", "rosemary", "thyme", "basil", "juniper", "cardamom", "aromatic"],
    icon: Sprout,
    accent: "text-emerald-200 bg-emerald-200/10",
  },
  {
    id: "spicy",
    name: "Spicy",
    description: "A lively warmth that draws you closer",
    keywords: ["saffron", "cardamom", "pepper", "cinnamon", "clove", "nutmeg", "ginger", "spice"],
    icon: Flame,
    accent: "text-red-200 bg-red-200/10",
  },
  {
    id: "powdery",
    name: "Powdery",
    description: "Soft, delicate, and close to the skin",
    keywords: ["powdery", "iris", "violet", "heliotrope", "aldehyde", "orris"],
    icon: Wind,
    accent: "text-violet-200 bg-violet-200/10",
  },
  {
    id: "green",
    name: "Green",
    description: "Fresh leaves and the feeling of a garden",
    keywords: ["green", "leaf", "tea", "mint", "vetiver", "galbanum", "grass", "fig leaf"],
    icon: Leaf,
    accent: "text-lime-200 bg-lime-200/10",
  },
  {
    id: "musky",
    name: "Musky",
    description: "A smooth, soft, and lasting finish",
    keywords: ["musk", "ambrette", "cashmere", "skin scent"],
    icon: Sparkles,
    accent: "text-sky-200 bg-sky-200/10",
  },
  {
    id: "soft-fresh",
    name: "Soft & Fresh",
    description: "Airy notes with a gentle, clean finish",
    keywords: ["fresh", "aldehyde", "white musk", "clean"],
    icon: Droplets,
    accent: "text-blue-200 bg-blue-200/10",
  },
];

const NOTE_ARTWORK: Array<{ terms: string[]; image: string }> = [
  { terms: ["rose"], image: "/notes/rose.webp" },
  { terms: ["jasmine", "orange blossom"], image: "/notes/jasmine.webp" },
  { terms: ["vanilla"], image: "/notes/vanilla.webp" },
  { terms: ["amber", "benzoin", "labdanum", "resin"], image: "/notes/amber.webp" },
  { terms: ["sandalwood", "cedar", "oud", "patchouli", "driftwood", "vetiver"], image: "/notes/sandalwood.webp" },
  { terms: ["saffron", "cardamom", "pepper"], image: "/notes/saffron.webp" },
  { terms: ["sea salt", "aquatic", "marine", "ocean"], image: "/notes/seasalt.webp" },
  { terms: ["bergamot", "citrus", "lemon", "lime", "mandarin", "orange", "grapefruit", "yuzu"], image: "/notes/bergamot.webp" },
];

export function normalizeNote(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function splitFragranceNotes(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/[,;\n|•]+/)
    .map((note) => note.trim())
    .filter(Boolean);
}

export function getProductNotes(product: Product): string[] {
  const allNotes = [
    ...(Array.isArray(product.notes) ? product.notes.flatMap(splitFragranceNotes) : []),
    ...splitFragranceNotes(product.topNotes),
    ...splitFragranceNotes(product.heartNotes),
    ...splitFragranceNotes(product.baseNotes),
  ];
  const unique = new Map<string, string>();
  for (const note of allNotes) {
    const normalized = normalizeNote(note);
    if (normalized && !unique.has(normalized)) unique.set(normalized, note);
  }
  return [...unique.values()];
}

export function getProductMatchesForNote(products: Product[], note: string): Product[] {
  const target = normalizeNote(note);
  return products.filter((product) =>
    getProductNotes(product).some((productNote) => normalizeNote(productNote) === target),
  );
}

export function getProductMatchesForFamily(products: Product[], family: ScentFamily): Product[] {
  return products.filter((product) =>
    getProductNotes(product).some((productNote) => {
      const normalized = normalizeNote(productNote);
      return family.keywords.some((keyword) => {
        const term = normalizeNote(keyword);
        return normalized === term || normalized.includes(term);
      });
    }),
  );
}

export function getNoteArtwork(note: string): string | null {
  const normalized = ` ${normalizeNote(note)} `;
  return NOTE_ARTWORK.find(({ terms }) =>
    terms.some((term) => normalized.includes(` ${normalizeNote(term)} `)),
  )?.image ?? null;
}
