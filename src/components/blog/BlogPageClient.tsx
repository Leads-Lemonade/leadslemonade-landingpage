"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import BlogHero from "./BlogHero";
import CategoryFilter from "./CategoryFilter";
import FeaturedBlog from "./FeaturedBlog";
import BlogCard from "./BlogCard";
import { getPublicBlogPage, getPublicCategoryOptions } from "@/lib/api/blog";
import type { BlogPost, Category } from "@/lib/blog-data";
import type { PublicCategoryOption } from "@/types/blog";

type Status = "loading" | "error" | "ready";
const PAGE_SIZE = 10;

export default function BlogPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initialPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [querySearch, setQuerySearch] = useState(search);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") ?? "All");
  const [page, setPage] = useState(Number.isFinite(initialPage) && initialPage > 0 ? initialPage : 1);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<PublicCategoryOption[]>([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  // True from a failed request until the next request succeeds; keeps "Try again" mounted (and focused) while it retries.
  const [failed, setFailed] = useState(false);
  const requestSequence = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuerySearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const categoryQuery = searchParams.get("category");
    if (!categoryQuery || categories.length === 0) return;
    const category = categories.find(
      (item) => item.slug === categoryQuery || item.name === categoryQuery,
    );
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncs URL param once categories load; moving it would change behavior
    if (category) setActiveCategory(category.name);
  }, [categories, searchParams]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (page > 1) params.set("page", String(page));
    if (querySearch) params.set("search", querySearch);
    if (activeCategory !== "All") {
      const category = categories.find(
        (item) => item.name === activeCategory || item.slug === activeCategory,
      );
      params.set("category", category?.slug ?? activeCategory);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [activeCategory, categories, page, pathname, querySearch, router]);

  useEffect(() => {
    const controller = new AbortController();
    const sequence = ++requestSequence.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading reset must run on every fetch; moving it would change behavior
    setStatus("loading");
    const selectedCategory = categories.find(
      (item) => item.name === activeCategory || item.slug === activeCategory,
    );

    Promise.all([
      getPublicBlogPage({
        page,
        pageSize: PAGE_SIZE,
        search: querySearch,
        category: selectedCategory?.slug,
      }, controller.signal),
      categories.length === 0 ? getPublicCategoryOptions() : Promise.resolve(categories),
    ])
      .then(([result, categoryOptions]) => {
        if (controller.signal.aborted || sequence !== requestSequence.current) return;
        setPosts(result.posts);
        setPagination({ page: result.page, total: result.total, totalPages: result.totalPages });
        if (categoryOptions.length > 0) setCategories(categoryOptions);
        setStatus("ready");
        setFailed(false);
      })
      .catch(() => {
        if (controller.signal.aborted || sequence !== requestSequence.current) return;
        setStatus("error");
        setFailed(true);
      });

    return () => controller.abort();
  }, [activeCategory, attempt, categories, page, querySearch]);

  const featured = posts[0];
  const filtered = featured ? posts.filter((post) => post.slug !== featured.slug) : [];
  const counts: Record<string, number> = status === "ready" ? { All: pagination.total, [activeCategory]: pagination.total } : {};

  function selectCategory(category: string) {
    setActiveCategory(category);
    setPage(1);
  }

  function goToPage(nextPage: number) {
    setPage(Math.min(Math.max(nextPage, 1), pagination.totalPages));
  }

  // The list stays hidden while "Try again" is on the page, so the focused button is never visually hidden.
  const showList = !failed && posts.length > 0;
  const message =
    status === "loading"
      ? "Loading articles…"
      : status === "error"
        ? "Unable to load articles. Check your connection and reload the page."
        : posts.length > 0
          ? `${pagination.total} ${pagination.total === 1 ? "article" : "articles"}`
          : querySearch || activeCategory !== "All"
            ? "No articles match. Clear the search box or select All."
            : "No articles yet.";

  return (
    <div>
      <BlogHero title="Insights, Strategies & Growth Systems" description="Learn AI automation, lead generation, GTM strategy, and revenue optimization." value={search} onChange={setSearch} />
      <section className="pb-6"><div className="max-w-[1200px] mx-auto px-[var(--pad,24px)]"><CategoryFilter categories={categories.map((category) => category.name as Category)} active={activeCategory} onSelect={selectCategory} counts={counts} /></div></section>
      <section className={showList ? "sr-only" : "py-24"}>
        <div className="max-w-[1200px] mx-auto px-[var(--pad,24px)]">
          <p role="status" style={{ color: "var(--color-muted)" }}>{message}</p>
          {failed && (
            // "loading" is set here as well as in the effect: the effect's update lands a task later, and a second click in that gap would start a second request.
            <button type="button" aria-disabled={status === "loading"} className="btn-secondary mt-4 aria-disabled:opacity-40" onClick={() => { if (status === "loading") return; setStatus("loading"); setAttempt((n) => n + 1); }}>Try again</button>
          )}
        </div>
      </section>
      {showList && <div aria-busy={status === "loading"}>
        <section className="py-12"><div className="max-w-[1200px] mx-auto px-[var(--pad,24px)]"><FeaturedBlog post={featured} /></div></section>
        <section className="pb-24"><div className="max-w-[1200px] mx-auto px-[var(--pad,24px)]">
          {filtered.length > 0 && <h2 className="text-2xl font-bold tracking-tight mb-8" style={{ fontFamily: "var(--font-display)" }}>Latest articles</h2>}
          {filtered.length > 0 && <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{filtered.map((post) => <BlogCard key={post.slug} post={post} />)}</div>}
          {pagination.totalPages > 1 && <div className="mt-10 flex items-center justify-center gap-4 text-sm"><button type="button" onClick={() => goToPage(page - 1)} aria-disabled={page <= 1} className="btn-secondary aria-disabled:opacity-40">Previous</button><span className="tabular-nums" style={{ color: "var(--color-muted)" }}>Page {page} of {pagination.totalPages}</span><button type="button" onClick={() => goToPage(page + 1)} aria-disabled={page >= pagination.totalPages} className="btn-secondary aria-disabled:opacity-40">Next</button></div>}
        </div></section>
      </div>}
    </div>
  );
}