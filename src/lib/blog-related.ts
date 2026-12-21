import type { Lang } from "@/dictionaries";
import { listPosts, type PostMeta } from "@/lib/blog";

export const RELATED_COUNT = 3;

/**
 * Related posts for the block at the end of a post, in the same language, never the post itself.
 *
 * Same frontmatter `topic` first. Within a topic the posts form a ring ordered by date (oldest first):
 * the related posts are the next `count` posts after this one in the ring, wrapping around. Walking the
 * ring spreads the links, so older posts in a big topic are linked too instead of every block showing
 * the same newest posts. If fewer than `count` other posts share the topic, the newest other posts in
 * that language fill the rest. `posts` defaults to every post in `lang`.
 */
export function relatedPosts(lang: Lang, slug: string, count = RELATED_COUNT, posts: PostMeta[] = listPosts(lang)): PostMeta[] {
  const self = posts.find((p) => p.slug === slug);
  const others = posts.filter((p) => p.slug !== slug);
  const oldestFirst = (a: PostMeta, b: PostMeta) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug);
  const newestFirst = (a: PostMeta, b: PostMeta) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug);
  const picked: PostMeta[] = [];
  if (self?.topic) {
    const ring = posts.filter((p) => p.topic === self.topic).sort(oldestFirst);
    const at = ring.findIndex((p) => p.slug === slug);
    for (let step = 1; step < ring.length && picked.length < count; step++) {
      picked.push(ring[(at + step) % ring.length]);
    }
  }
  if (picked.length < count) {
    const rest = others.filter((p) => !picked.includes(p)).sort(newestFirst);
    picked.push(...rest.slice(0, count - picked.length));
  }
  return picked;
}
