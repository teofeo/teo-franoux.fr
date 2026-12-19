import type { APIRoute, GetStaticPaths } from "astro";
import type { CollectionEntry } from "astro:content";

import { siteConfig } from "@/config/site";
import { h, ogColors as colors, renderOgImage } from "@/lib/og";
import { formatDate, getPublishedPosts } from "@/utils/posts";

export const getStaticPaths = (async () => {
    const posts = await getPublishedPosts();

    return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

// Taille du titre adaptée à sa longueur pour tenir sur 3 lignes max
const titleSize = (title: string) => (title.length <= 45 ? 72 : title.length <= 75 ? 60 : 52);

export const GET: APIRoute = async ({ props, site }) => {
    const { post } = props as { post: CollectionEntry<"blog"> };
    const domain = site!.host;

    const image = h(
        {
            width: "100%",
            height: "100%",
            // Padding inclus dans la taille (défaut content-box depuis satori 0.66).
            boxSizing: "border-box",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 80px",
            backgroundColor: colors.background,
            backgroundImage: `radial-gradient(circle at 85% 15%, ${colors.accent} 0%, rgba(244, 246, 241, 0) 45%)`,
            fontFamily: "Geist",
            color: colors.foreground,
        },
        [
            h({ alignItems: "center", gap: 16, fontSize: 26 }, [
                h(
                    {
                        alignItems: "center",
                        justifyContent: "center",
                        width: 52,
                        height: 52,
                        borderRadius: 12,
                        backgroundColor: colors.primary,
                        color: "#FFFFFF",
                        fontWeight: 700,
                        fontSize: 24,
                    },
                    ">_",
                ),
                h({ fontWeight: 700 }, domain),
                h({ color: colors.muted }, "/ blog"),
            ]),

            h({ flexDirection: "column", gap: 32 }, [
                h(
                    {
                        fontSize: titleSize(post.data.title),
                        fontWeight: 700,
                        letterSpacing: "-0.02em",
                        lineHeight: 1.15,
                    },
                    post.data.title,
                ),
                h(
                    { flexWrap: "wrap", gap: 12 },
                    post.data.tags.slice(0, 5).map((tag) =>
                        h(
                            {
                                padding: "8px 18px",
                                borderRadius: 999,
                                backgroundColor: colors.accent,
                                color: colors.primary,
                                fontSize: 22,
                                fontWeight: 700,
                            },
                            tag,
                        ),
                    ),
                ),
            ]),

            h({ alignItems: "center", gap: 16, fontSize: 24 }, [
                h({ width: 48, height: 6, borderRadius: 3, backgroundColor: colors.primary }),
                h({ fontWeight: 700 }, siteConfig.author.name),
                h({ color: colors.muted }, `· ${formatDate(post.data.pubDate)}`),
            ]),
        ],
    );

    return renderOgImage(image);
};
