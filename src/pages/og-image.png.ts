import type { APIRoute } from "astro";

import { siteConfig } from "@/config/site";
import { stack } from "@/data/stack";
import { h, ogColors as colors, renderOgImage } from "@/lib/og";

const terminalLine = (prompt: string, text: string, color: string) =>
    h({ gap: 12, fontSize: 22 }, [
        h({ color: colors.muted }, prompt),
        h({ color }, text),
    ]);

export const GET: APIRoute = async ({ site }) => {
    const domain = site!.host;

    const image = h(
        {
            width: "100%",
            height: "100%",
            // Padding inclus dans la taille (défaut content-box depuis satori 0.66).
            boxSizing: "border-box",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "72px 80px",
            backgroundColor: colors.background,
            backgroundImage: `radial-gradient(circle at 85% 15%, ${colors.accent} 0%, rgba(244, 246, 241, 0) 45%)`,
            fontFamily: "Geist",
            color: colors.foreground,
        },
        [
            h({ flexDirection: "column", justifyContent: "space-between", height: "100%" }, [
                h({ flexDirection: "column" }, [
                    h({ fontSize: 28, color: colors.muted }, "Bonjour, je suis"),
                    h(
                        { fontSize: 96, fontWeight: 700, letterSpacing: "-0.03em", marginTop: 8 },
                        `${siteConfig.name}.`,
                    ),
                    h(
                        { fontSize: 40, fontWeight: 700, color: colors.primary, marginTop: 12 },
                        "DevOps & Infrastructure.",
                    ),
                    h(
                        { fontSize: 26, color: colors.muted, marginTop: 24, maxWidth: 560, lineHeight: 1.4 },
                        "Je construis, automatise et déploie des systèmes reproductibles et fiables.",
                    ),
                ]),
                h({ alignItems: "center", gap: 16 }, [
                    h({ width: 48, height: 6, borderRadius: 3, backgroundColor: colors.primary }),
                    h({ fontSize: 26, fontWeight: 700 }, domain),
                ]),
            ]),

            h(
                {
                    flexDirection: "column",
                    width: 400,
                    borderRadius: 16,
                    border: `1px solid ${colors.border}`,
                    backgroundColor: colors.card,
                    boxShadow: "0 20px 40px rgba(23, 32, 29, 0.08)",
                },
                [
                    h(
                        {
                            alignItems: "center",
                            gap: 8,
                            padding: "16px 20px",
                            borderBottom: `1px solid ${colors.border}`,
                        },
                        [
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border }),
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border }),
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.border }),
                            h({ marginLeft: 12, fontSize: 18, color: colors.muted }, "teo@homelab"),
                        ],
                    ),
                    h({ flexDirection: "column", gap: 14, padding: "24px 24px 28px" }, [
                        terminalLine("$", "whoami", colors.foreground),
                        h({ fontSize: 22, color: colors.primary }, "teo"),
                        terminalLine("$", "ls ~/stack", colors.foreground),
                        h(
                            { fontSize: 22, color: colors.muted, lineHeight: 1.5 },
                            stack.map((tech) => tech.name.toLowerCase()).join("  "),
                        ),
                        terminalLine("$", "_", colors.primary),
                    ]),
                ],
            ),
        ],
    );

    return renderOgImage(image);
};
