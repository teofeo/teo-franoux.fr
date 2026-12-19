import rss from "@astrojs/rss";
import type { APIRoute } from "astro";

import { siteConfig } from "@/config/site";
import { getPublishedPosts } from "@/utils/posts";

/**
 * Les lecteurs RSS n'ont pas de page de référence : les liens et images
 * relatifs (« /blog/... ») sont rendus absolus.
 */
const absolutizeUrls = (html: string, site: URL) =>
    html.replace(/(href|src)="\/(?!\/)/g, `$1="${new URL("/", site).href}`);

export const GET: APIRoute = async (context) => {
    const site = context.site!;
    const posts = await getPublishedPosts();

    return rss({
        title: `Blog - ${siteConfig.name}`,
        description: "Articles sur le DevOps, l'infrastructure, le cloud et mon homelab.",
        site,
        trailingSlash: true,
        customData: "<language>fr-FR</language>",
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: `/blog/${post.id}/`,
            categories: post.data.tags,
            // Format RSS 2.0 attendu : « email (Nom) »
            author: `${siteConfig.email} (${siteConfig.author.name})`,
            content: post.rendered?.html ? absolutizeUrls(post.rendered.html, site) : undefined,
        })),
    });
};
