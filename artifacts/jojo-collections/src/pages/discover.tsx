import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  X,
} from "lucide-react";
import { useListProducts, type Product } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { CldImg } from "@/components/cld-img";
import { useCurrency } from "@/components/currency-context";
import { apiFetch } from "@/lib/api";
import {
  getNoteArtwork,
  getProductMatchesForFamily,
  getProductMatchesForNote,
  getProductNotes,
  normalizeNote,
  SCENT_FAMILIES,
  type ScentFamily,
} from "@/lib/fragrance-discovery";

type BlogPost = {
  id: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  author: string;
  createdAt: string;
};

type Selection =
  | { kind: "family"; family: ScentFamily }
  | { kind: "note"; note: string }
  | null;

function ProductCard({ product, format }: { product: Product; format: (amount: number) => string }) {
  return (
    <Link href={`/product/${product.id}`}>
      <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/45 transition duration-300 hover:-translate-y-1 hover:border-amber-200/30 hover:bg-white/5">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950">
          {product.imageUrl ? (
            <CldImg
              src={product.imageUrl}
              w={360}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ShoppingBag className="h-9 w-9 text-sky-200/35" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="p-3 sm:p-4">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-200/75">
            {product.brand}
          </p>
          <h3 className="line-clamp-2 font-serif text-sm text-sky-50 sm:text-base">{product.name}</h3>
          <p className="mt-2 text-sm font-medium text-sky-100">{format(product.price)}</p>
        </div>
      </article>
    </Link>
  );
}

export default function DiscoverPage() {
  const { data: productData, isLoading: productsLoading, isError: productsError } = useListProducts();
  const products = productData ?? [];
  const { format } = useCurrency();
  const [search, setSearch] = useState("");
  const [selection, setSelection] = useState<Selection>(null);
  const [articles, setArticles] = useState<BlogPost[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [articlesError, setArticlesError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    apiFetch("/api/blog")
      .then((response) => {
        if (!response.ok) throw new Error("Could not load articles");
        return response.json();
      })
      .then((data: unknown) => {
        if (isCurrent) setArticles(Array.isArray(data) ? data as BlogPost[] : []);
      })
      .catch(() => {
        if (isCurrent) setArticlesError(true);
      })
      .finally(() => {
        if (isCurrent) setArticlesLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const allNotes = useMemo(() => {
    const uniqueNotes = new Map<string, string>();
    for (const product of products) {
      for (const note of getProductNotes(product)) {
        const key = normalizeNote(note);
        if (key && !uniqueNotes.has(key)) uniqueNotes.set(key, note);
      }
    }
    return [...uniqueNotes.values()].sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filteredFamilies = useMemo(() => {
    const query = normalizeNote(search);
    return SCENT_FAMILIES.filter((family) =>
      !query ||
      normalizeNote(family.name).includes(query) ||
      normalizeNote(family.description).includes(query) ||
      family.keywords.some((keyword) => normalizeNote(keyword).includes(query)),
    );
  }, [search]);

  const filteredNotes = useMemo(() => {
    const query = normalizeNote(search);
    return allNotes.filter((note) => !query || normalizeNote(note).includes(query));
  }, [allNotes, search]);

  const filteredArticles = useMemo(() => {
    const query = normalizeNote(search);
    return articles.filter((article) =>
      !query ||
      normalizeNote(article.title).includes(query) ||
      normalizeNote(article.summary).includes(query),
    );
  }, [articles, search]);

  const matchingProducts = useMemo(() => {
    if (!selection) return [];
    return selection.kind === "family"
      ? getProductMatchesForFamily(products, selection.family)
      : getProductMatchesForNote(products, selection.note);
  }, [products, selection]);

  const closeSelection = () => setSelection(null);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-sky-200/10 bg-gradient-to-br from-[#10264a] via-[#11172d] to-[#241b17] px-6 py-9 sm:px-10 sm:py-12">
          <div className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-amber-200/10 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl" />
          <div className="max-w-3xl">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              The Lenz fragrance journal
            </p>
            <h1 className="font-serif text-3xl leading-tight text-sky-50 sm:text-5xl">
              Find the notes that feel like you.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-sky-100/65 sm:text-base">
              Explore scent families, learn the ingredients behind your favourite fragrances, and discover your next signature scent.
            </p>
            <label className="mt-7 flex max-w-xl items-center gap-3 rounded-2xl border border-white/10 bg-black/25 px-4 py-3.5 shadow-lg shadow-black/10">
              <Search className="h-5 w-5 shrink-0 text-sky-200/60" aria-hidden="true" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search a note, family, or article"
                className="min-w-0 flex-1 bg-transparent text-sm text-sky-50 outline-none placeholder:text-sky-100/40"
                aria-label="Search fragrance notes, families, and articles"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="rounded-full p-1 text-sky-200/60 transition hover:bg-white/10 hover:text-sky-50"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          </div>
        </section>

        <section className="mt-10 sm:mt-14" aria-labelledby="families-title">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">Start with a feeling</p>
              <h2 id="families-title" className="mt-2 font-serif text-2xl text-sky-50 sm:text-3xl">
                Explore scent families
              </h2>
            </div>
            {selection && (
              <button type="button" onClick={closeSelection} className="text-sm text-sky-200/70 transition hover:text-sky-50">
                Clear selection
              </button>
            )}
          </div>

          {productsError ? (
            <div className="rounded-2xl border border-rose-200/15 bg-rose-950/20 p-6 text-sm text-rose-100/75">
              Fragrance families are temporarily unavailable. Please try again later.
            </div>
          ) : productsLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="h-36 animate-pulse rounded-2xl border border-white/5 bg-white/5" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {filteredFamilies.map((family) => {
                const Icon = family.icon;
                const count = getProductMatchesForFamily(products, family).length;
                const isSelected = selection?.kind === "family" && selection.family.id === family.id;
                return (
                  <button
                    key={family.id}
                    type="button"
                    onClick={() => setSelection(isSelected ? null : { kind: "family", family })}
                    aria-pressed={isSelected}
                    className={`group min-h-36 rounded-2xl border p-4 text-left transition duration-200 sm:p-5 ${
                      isSelected
                        ? "border-amber-200/50 bg-amber-100/10 shadow-lg shadow-amber-950/20"
                        : "border-white/10 bg-slate-950/35 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/5"
                    }`}
                  >
                    <span className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full ${family.accent}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="block font-medium text-sky-50">{family.name}</span>
                    <span className="mt-1 block text-xs leading-5 text-sky-100/50">{family.description}</span>
                    <span className="mt-3 block text-[11px] uppercase tracking-wider text-sky-200/45">
                      {count} {count === 1 ? "fragrance" : "fragrances"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {filteredFamilies.length === 0 && !productsLoading && (
            <p className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-sky-100/55">
              No scent families match “{search}”.
            </p>
          )}
        </section>

        <section className="mt-11 sm:mt-14" aria-labelledby="notes-title">
          <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">Get to know the ingredients</p>
              <h2 id="notes-title" className="mt-2 font-serif text-2xl text-sky-50 sm:text-3xl">Explore by note</h2>
            </div>
            <p className="text-sm text-sky-100/45">{allNotes.length} notes in the collection</p>
          </div>

          {productsError ? (
            <div className="rounded-2xl border border-rose-200/15 bg-rose-950/20 p-6 text-sm text-rose-100/75">
              Notes are temporarily unavailable. Please try again later.
            </div>
          ) : productsLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 10 }, (_, index) => (
                <div key={index} className="h-40 animate-pulse rounded-2xl border border-white/5 bg-white/5" />
              ))}
            </div>
          ) : filteredNotes.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {filteredNotes.map((note) => {
                const artwork = getNoteArtwork(note);
                const isSelected = selection?.kind === "note" && normalizeNote(selection.note) === normalizeNote(note);
                const matchCount = getProductMatchesForNote(products, note).length;
                return (
                  <button
                    key={normalizeNote(note)}
                    type="button"
                    onClick={() => setSelection(isSelected ? null : { kind: "note", note })}
                    aria-pressed={isSelected}
                    className={`group flex min-h-40 flex-col items-center justify-center rounded-2xl border px-3 py-4 text-center transition duration-200 ${
                      isSelected
                        ? "border-amber-200/50 bg-amber-100/10"
                        : "border-white/10 bg-slate-950/35 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/5"
                    }`}
                  >
                    <span className="mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-white/10 to-sky-100/5">
                      {artwork ? (
                        <img src={artwork} alt="" loading="lazy" className="h-16 w-16 object-contain" />
                      ) : (
                        <Tag className="h-7 w-7 text-sky-200/65" aria-hidden="true" />
                      )}
                    </span>
                    <span className="max-w-full truncate text-sm font-medium text-sky-50">{note}</span>
                    <span className="mt-1 text-[10px] text-sky-100/45">
                      {matchCount} {matchCount === 1 ? "fragrance" : "fragrances"}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
              <Tag className="mx-auto h-8 w-8 text-sky-200/45" aria-hidden="true" />
              <p className="mt-3 text-sm text-sky-100/60">
                {search ? `No fragrance notes match “${search}”.` : "Notes will appear here as they are added to the collection."}
              </p>
            </div>
          )}
        </section>

        {selection && (
          <section className="mt-11 rounded-3xl border border-amber-100/15 bg-gradient-to-br from-amber-100/[0.06] to-transparent p-5 sm:mt-14 sm:p-8" aria-live="polite">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-100/60">
                  {selection.kind === "family" ? "Scent family" : "Fragrance note"}
                </p>
                <h2 className="mt-2 font-serif text-2xl text-sky-50">
                  {selection.kind === "family" ? selection.family.name : selection.note}
                </h2>
                <p className="mt-1 text-sm text-sky-100/55">
                  {matchingProducts.length} {matchingProducts.length === 1 ? "fragrance" : "fragrances"} to explore
                </p>
              </div>
              <button
                type="button"
                onClick={closeSelection}
                className="rounded-full border border-white/10 p-2 text-sky-100/60 transition hover:bg-white/10 hover:text-sky-50"
                aria-label="Close fragrance results"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {productsLoading ? (
              <p className="text-sm text-sky-100/55">Loading matching fragrances…</p>
            ) : matchingProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {matchingProducts.map((product) => (
                  <ProductCard key={product.id} product={product} format={format} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-black/15 p-6 text-center">
                <p className="text-sm text-sky-100/65">No current products match this selection.</p>
                <Link href="/shop" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-amber-100 hover:text-white">
                  Browse the full shop <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </section>
        )}

        <section className="mt-12 border-t border-white/10 pt-10 sm:mt-16 sm:pt-14" aria-labelledby="journal-title">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">Stories and guides</p>
              <h2 id="journal-title" className="mt-2 font-serif text-2xl text-sky-50 sm:text-3xl">From the fragrance journal</h2>
            </div>
            <Link href="/blog" className="hidden items-center gap-2 text-sm text-sky-200/65 transition hover:text-sky-50 sm:inline-flex">
              All articles <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {articlesLoading ? (
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }, (_, index) => (
                <div key={index} className="h-64 animate-pulse rounded-2xl border border-white/5 bg-white/5" />
              ))}
            </div>
          ) : articlesError ? (
            <div className="rounded-2xl border border-rose-200/15 bg-rose-950/20 p-6 text-sm text-rose-100/75">
              Journal articles could not be loaded right now. Please try again later.
            </div>
          ) : filteredArticles.length > 0 ? (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                {filteredArticles.map((article) => (
                  <Link key={article.id} href={`/blog/${article.id}`}>
                    <article className="group h-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/35 transition hover:border-amber-100/25 hover:bg-white/[0.04]">
                      {article.imageUrl ? (
                        <div className="aspect-[16/9] overflow-hidden bg-slate-900">
                          <CldImg src={article.imageUrl} w={600} alt={article.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                        </div>
                      ) : (
                        <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-sky-950 to-slate-900">
                          <BookOpen className="h-10 w-10 text-sky-200/50" aria-hidden="true" />
                        </div>
                      )}
                      <div className="p-5">
                        <h3 className="line-clamp-2 font-serif text-lg text-sky-50 transition group-hover:text-amber-100">{article.title}</h3>
                        <p className="mt-2 line-clamp-2 text-sm leading-5 text-sky-100/55">{article.summary}</p>
                        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-sky-100/40">
                          <span className="inline-flex items-center gap-1.5"><User className="h-3 w-3" />{article.author}</span>
                          <span className="inline-flex items-center gap-1.5"><Calendar className="h-3 w-3" />{new Date(article.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
              <Link href="/blog" className="mt-5 inline-flex items-center gap-2 text-sm text-sky-200/65 transition hover:text-sky-50 sm:hidden">
                All articles <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-sky-200/45" aria-hidden="true" />
              <p className="mt-3 text-sm text-sky-100/60">
                {search ? `No articles match “${search}”.` : "New fragrance stories and guides will appear here."}
              </p>
            </div>
          )}
        </section>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center sm:flex-row sm:text-left">
          <div>
            <p className="font-serif text-lg text-sky-50">Ready to explore the collection?</p>
            <p className="mt-1 text-sm text-sky-100/50">Browse every fragrance and find the right fit.</p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-50">
            Shop fragrances <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Layout>
  );
}
