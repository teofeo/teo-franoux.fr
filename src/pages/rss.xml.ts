import rss from "@astrojs/rss";
import type { APIRoute } from "astro";

import { siteConfig } from "@/config/site";
import { getPublishedPosts } from "@/utils/posts";

export const GET: APIRoute = async (context) => {
    const posts = await getPublishedPosts();

    return rss({
        title: `Blog - ${siteConfig.name}`,
        description: "Articles sur le DevOps, l'infrastructure, le cloud et mon homelab.",
        site: context.site!,
        trailingSlash: true,
        customData: "<language>fr-FR</language>",
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: `/blog/${post.id}/`,
            categories: post.data.tags,
        })),
    });
};
