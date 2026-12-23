import { PortableText } from "@portabletext/react";
import localFont from "next/font/local";
import Link from "next/link";
import Image from "next/image";
import { fetchSanity } from "@/sanity/lib/client";
import { BLOG_QUERY, BLOG_SLUGS_QUERY } from "@/sanity/lib/queries";
import { notFound } from "next/navigation";
import styles from "./post.module.css";

const inter = localFont({
  src: "./fonts/inter/Inter-VariableFont_slnt,wght.woff2",
  weight: "300 900",
  style: "normal",
  display: "fallback",
  variable: "--font-blog-inter",
  adjustFontFallback: false,
  fallback: ["sans-serif"],
});

const cardo = localFont({
  src: [
    { path: "./fonts/cardo/cardo_normal_400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cardo/cardo_normal_700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/cardo/cardo_italic_400.woff2", weight: "400", style: "italic" },
  ],
  display: "fallback",
  variable: "--font-blog-cardo",
  adjustFontFallback: false,
  fallback: ["serif"],
  preload: false,
});

const EMPTY_BLOG_STATIC_SLUG = "__no-blog__";

export const dynamicParams = false;

export async function generateStaticParams() {
  const items = await fetchSanity(BLOG_SLUGS_QUERY);
  const slugs = (items ?? [])
    .filter((item: { slug: string | null }): item is { slug: string } => Boolean(item.slug))
    .map((item: { slug: string }) => ({ slug: item.slug }));

  return slugs.length > 0 ? slugs : [{ slug: EMPTY_BLOG_STATIC_SLUG }];
}

export default async function PostBlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === EMPTY_BLOG_STATIC_SLUG) notFound();

  const post = await fetchSanity(BLOG_QUERY, { slug });

  if (!post) notFound();

  return (
    <section className="bg-[#f5f6f8] py-16 min-h-screen">
      <article className={`${styles.post} ${inter.variable} ${cardo.variable} max-w-[860px] mx-auto px-6 md:px-[95px]`}>
        <Link
          href="/resources/blog"
          className="text-quantum-blue text-[12px] font-semibold uppercase tracking-[0.12em] hover:underline mb-10 inline-block"
        >
          ← Back to Blog
        </Link>
        {post.mainImage && (
          <div className="relative w-full max-h-[400px] overflow-hidden rounded-lg mb-8">
            <Image
              src={post.mainImage}
              alt={post.mainImageAlt ?? post.title}
              width={1200}
              height={630}
              className="w-full h-auto object-cover"
              priority
            />
          </div>
        )}
        <p className={`${styles.date} mb-4`}>{new Date(post.publishedAt).toDateString()}</p>
        <h1 className={`${styles.title} mb-8`}>{post.title}</h1>
        <div className={styles.content}>
          {post.summary && <p><strong>{post.summary}</strong></p>}
          {post.body && <PortableText value={post.body} />}
        </div>
        {(post.previousPost || post.nextPost) && (
          <nav aria-label="Blog post navigation" className="mt-14 grid gap-6 border-t border-[#d7dce2] pt-8 sm:grid-cols-2">
            {post.previousPost && (
              <Link
                href={`/resources/blog/${post.previousPost.slug}`}
                rel="prev"
                className="group max-w-sm text-left"
              >
                <span className="block text-[0.75rem] font-medium uppercase tracking-[0.12em] text-quantum-blue">
                  ← Previous post
                </span>
                <span className="mt-2 block text-[1.05rem] font-medium leading-snug text-[#2b2f38] group-hover:underline">
                  {post.previousPost.title}
                </span>
              </Link>
            )}
            {post.nextPost && (
              <Link
                href={`/resources/blog/${post.nextPost.slug}`}
                rel="next"
                className="group max-w-sm text-right sm:col-start-2 sm:justify-self-end"
              >
                <span className="block text-[0.75rem] font-medium uppercase tracking-[0.12em] text-quantum-blue">
                  Next post →
                </span>
                <span className="mt-2 block text-[1.05rem] font-medium leading-snug text-[#2b2f38] group-hover:underline">
                  {post.nextPost.title}
                </span>
              </Link>
            )}
          </nav>
        )}
      </article>
    </section>
  );
}
