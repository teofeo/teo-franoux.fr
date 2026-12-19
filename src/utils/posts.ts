import { getCollection, type CollectionEntry } from "astro:content";

import { tagLabels } from "@/data/tags";
import { slugifyTag } from "@/utils/slugify";

type Post = CollectionEntry<"blog">;

/** Orthographe retenue pour chaque clé de tag : celle de `tagLabels`, sinon la plus utilisée. */
function getTagNames(posts: Post[]): Map<string, string> {
    const spellings = new Map<string, Map<string, number>>();

    for (const tag of posts.flatMap((post) => post.data.tags)) {
        const slug = slugifyTag(tag);
        if (!slug) continue;

        const counts = spellings.get(slug) ?? new Map<string, number>();
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
        spellings.set(slug, counts);
    }

    const names = new Map<string, string>();

    for (const [slug, counts] of spellings) {
        const [mostUsed] = [...counts].sort(
            (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr"),
        )[0];
        names.set(slug, tagLabels[slug] ?? mostUsed);
    }

    return names;
}

/**
 * Articles publiés (brouillons inclus si SHOW_DRAFTS), du plus récent au plus ancien.
 * Les tags sont uniformisés : orthographe unique et sans doublon dans un même article.
 */
export async function getPublishedPosts(): Promise<Post[]> {
    const showDrafts = import.meta.env.SHOW_DRAFTS === "true";
    const posts = await getCollection("blog", ({ data }) => showDrafts || !data.draft);
    const tagNames = getTagNames(posts);

    return posts
        .map((post) => {
            const tags = new Map<string, string>();

            for (const tag of post.data.tags) {
                const slug = slugifyTag(tag);
                if (slug && !tags.has(slug)) tags.set(slug, tagNames.get(slug)!);
            }

            return { ...post, data: { ...post.data, tags: [...tags.values()] } };
        })
        .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Tous les tags utilisés, avec leur slug et leur nombre d'articles, triés par nombre décroissant. */
export function getTags(posts: Post[]) {
    const tags = new Map<string, { name: string; slug: string; count: number }>();

    for (const tag of posts.flatMap((post) => post.data.tags)) {
        const slug = slugifyTag(tag);
        const entry = tags.get(slug) ?? { name: tag, slug, count: 0 };
        entry.count++;
        tags.set(slug, entry);
    }

    return [...tags.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}

export const formatDate = (date: Date) =>
    date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
