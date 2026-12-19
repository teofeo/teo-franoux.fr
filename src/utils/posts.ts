import { getCollection, type CollectionEntry } from "astro:content";

import { slugifyTag } from "@/utils/slugify";

/** Articles publiés (brouillons inclus si SHOW_DRAFTS), du plus récent au plus ancien. */
export async function getPublishedPosts(): Promise<CollectionEntry<"blog">[]> {
    const showDrafts = import.meta.env.SHOW_DRAFTS === "true";
    const posts = await getCollection("blog", ({ data }) => showDrafts || !data.draft);

    return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Tous les tags utilisés, avec leur slug et leur nombre d'articles, triés par nombre décroissant. */
export function getTags(posts: CollectionEntry<"blog">[]) {
    const tags = new Map<string, { name: string; slug: string; count: number }>();

    for (const tag of posts.flatMap((post) => post.data.tags)) {
        const slug = slugifyTag(tag);
        const entry = tags.get(slug) ?? { name: tag, slug, count: 0 };
        entry.count++;
        tags.set(slug, entry);
    }

    return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}

export const tagUrl = (tag: string) => `/blog/tags/${slugifyTag(tag)}/`;

export const formatDate = (date: Date) =>
    date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
