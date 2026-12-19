/** Minuscules et sans accents : « Réseau » → « reseau ». Utilisé aussi côté client pour la recherche. */
export function normalizeText(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "");
}

/** Clé unique d'un tag : « Réseau », « reseau » et « RÉSEAU » donnent tous « reseau ». */
export function slugifyTag(tag: string): string {
    return normalizeText(tag)
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
