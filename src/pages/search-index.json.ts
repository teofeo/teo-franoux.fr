import type { APIRoute } from "astro";
import { render } from "astro:content";

import { formatDate, getPublishedPosts } from "@/utils/posts";
import type { SearchIndexPost } from "@/utils/search-index";
import { slugifyTag } from "@/utils/slugify";

export const GET: APIRoute = async () => {
    const posts = await getPublishedPosts();

    const index: SearchIndexPost[] = await Promise.all(
        posts.map(async (post) => {
            const { remarkPluginFrontmatter } = await render(post);

            return {
                title: post.data.title,
                description: post.data.description,
                url: `/blog/${post.id}/`,
                date: post.data.pubDate.toISOString(),
                dateLabel: formatDate(post.data.pubDate),
                minutesRead: remarkPluginFrontmatter.minutesRead,
                tags: post.data.tags.map((name) => ({ slug: slugifyTag(name), name })),
            };
        }),
    );

    return new Response(JSON.stringify(index), {
        headers: { "Content-Type": "application/json; charset=utf-8" },
    });
};
