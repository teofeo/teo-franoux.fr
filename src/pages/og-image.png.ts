import type { APIRoute } from "astro";

import { siteConfig } from "@/config/site";
import { kubectlStatus, kubestronaut } from "@/data/kubestronaut";
import { h, ogColors as colors, renderOgImage } from "@/lib/og";

const terminalLine = (prompt: string, text: string, color: string) =>
    h({ gap: 12, fontSize: 22 }, [
        h({ color: colors.primary }, prompt),
        h({ color }, text),
    ]);

/** Ligne du tableau `kubectl get certs` : colonnes de largeur fixe. */
const certRow = (name: string, status: string, color: string, bold = false) =>
    h({ fontSize: 22, fontWeight: bold ? 700 : 400 }, [
        h({ width: 120, color: bold ? colors.muted : colors.foreground }, name),
        h({ color }, status),
    ]);

export const GET: APIRoute = async ({ site }) => {
    const domain = site!.host;
    const { certifications, deadline } = kubestronaut;
    const obtained = certifications.filter((cert) => cert.status === "obtenue").length;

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
                    h(
                        { fontSize: 96, fontWeight: 700, letterSpacing: "-0.03em" },
                        [h({}, siteConfig.name), h({ color: colors.primary }, ".")],
                    ),
                    h(
                        { fontSize: 40, fontWeight: 700, color: colors.primary, marginTop: 8 },
                        "DevOps & Infrastructure.",
                    ),
                    h(
                        { fontSize: 26, color: colors.muted, marginTop: 20, maxWidth: 560, lineHeight: 1.4 },
                        "Je construis, automatise et déploie des systèmes reproductibles et fiables.",
                    ),

                    // Pastille « Objectif Kubestronaut »
                    h(
                        {
                            alignSelf: "flex-start",
                            alignItems: "center",
                            gap: 12,
                            marginTop: 32,
                            padding: "10px 20px",
                            borderRadius: 999,
                            border: `1px solid ${colors.primary}55`,
                            backgroundColor: `${colors.primary}1A`,
                            color: colors.primary,
                            fontSize: 22,
                        },
                        [
                            h({ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary }),
                            h({ fontWeight: 700 }, "Objectif Kubestronaut"),
                            h({}, `· ${obtained}/${certifications.length} · ${deadline}`),
                        ],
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
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: "#ff5f57" }),
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: "#febc2e" }),
                            h({ width: 12, height: 12, borderRadius: 6, backgroundColor: "#28c840" }),
                            h({ marginLeft: 12, fontSize: 18, color: colors.muted }, "teo@homelab: ~"),
                        ],
                    ),
                    h({ flexDirection: "column", gap: 12, padding: "24px 24px 28px" }, [
                        terminalLine("$", "kubectl get certs", colors.foreground),
                        h({ flexDirection: "column", gap: 8, marginTop: 4 }, [
                            certRow("NAME", "STATUS", colors.muted, true),
                            ...certifications.map((cert) =>
                                certRow(
                                    cert.code.toLowerCase(),
                                    kubectlStatus[cert.status],
                                    cert.status === "a-venir" ? colors.muted : colors.primary,
                                ),
                            ),
                        ]),
                        h({ marginTop: 8 }, [terminalLine("$", "_", colors.primary)]),
                    ]),
                ],
            ),
        ],
    );

    return renderOgImage(image);
};
