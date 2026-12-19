/** Entrée de /search-index.json, chargé à la demande par BlogFilters. */
export interface SearchIndexPost {
    title: string;
    description: string;
    url: string;
    date: string;
    dateLabel: string;
    minutesRead: number;
    tags: { slug: string; name: string }[];
}
