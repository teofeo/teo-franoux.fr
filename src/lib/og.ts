import { readFile } from "node:fs/promises";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export const ogColors = {
    background: "#F4F6F1",
    foreground: "#17201D",
    primary: "#287878",
    muted: "#596560",
    accent: "#D9EAE5",
    border: "#D2DAD4",
    card: "#FBFCF9",
};

export type OgNode = {
    type: string;
    props: { style?: Record<string, unknown>; children?: unknown };
};

/** Raccourci pour un <div> en flex (satori l'exige dès qu'il y a plusieurs enfants). */
export const h = (
    style: Record<string, unknown>,
    children?: OgNode | OgNode[] | string,
): OgNode => ({
    type: "div",
    props: { style: { display: "flex", ...style }, children },
});

// satori lit uniquement les polices .ttf/.otf/.woff (pas .woff2)
const loadFont = (weight: 400 | 700) =>
    readFile(
        `${process.cwd()}/node_modules/@fontsource/geist/files/geist-latin-${weight}-normal.woff`,
    );

let fonts: Promise<Parameters<typeof satori>[1]["fonts"]> | undefined;

const getFonts = () =>
    (fonts ??= Promise.all([loadFont(400), loadFont(700)]).then(([regular, bold]) => [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: bold, weight: 700, style: "normal" },
    ]));

/** Rend un arbre satori en réponse PNG 1200×630. */
export async function renderOgImage(node: OgNode): Promise<Response> {
    const svg = await satori(node as Parameters<typeof satori>[0], {
        width: OG_WIDTH,
        height: OG_HEIGHT,
        fonts: await getFonts(),
    });

    const png = new Resvg(svg, { fitTo: { mode: "width", value: OG_WIDTH } })
        .render()
        .asPng();

    return new Response(new Uint8Array(png), {
        headers: { "Content-Type": "image/png" },
    });
}
