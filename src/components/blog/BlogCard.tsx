import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/blog-data";
import { isValidImageUrl } from "@/lib/site";

interface BlogCardProps {
  post: BlogPost;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function BlogCard({ post }: BlogCardProps) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col border overflow-hidden"
      style={{
        background: "var(--color-paper-2)",
        borderColor: "var(--color-rule)",
        borderRadius: "var(--radius-card)",
      }}
    >
      {isValidImageUrl(post.image) && (
        <div className="relative aspect-[16/10]">
          <Image src={post.image} alt="" fill unoptimized className="object-cover outline outline-1 -outline-offset-1 outline-black/10" />
        </div>
      )}

      <div className="p-5 flex flex-col flex-1">
        <span
          className="inline-flex w-fit px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-widest mb-3"
          style={{ background: "var(--color-paper-3)", color: "var(--color-ink-2)" }}
        >
          {post.category}
        </span>
        <h3
          className="text-lg font-bold tracking-tight mb-2 group-hover:underline"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {post.title}
        </h3>
        <p className="text-sm mb-4 flex-1" style={{ color: "var(--color-muted)" }}>
          {post.excerpt}
        </p>

        <div className="flex items-center gap-2 text-xs" style={{ color: "var(--color-muted)" }}>
          <div
            className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: "var(--color-accent)", color: "var(--color-accent-ink)" }}
          >
            {initials(post.author)}
          </div>
          <span>{post.author}</span>
          <span>·</span>
          <span>{post.readingTime}</span>
        </div>
      </div>
    </Link>
  );
}
