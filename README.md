# 🌐 Mon Site Personnel - Téo Franoux

Mon site internet personnel sur le web, conçu pour centraliser mon parcours, partager mes retours d'expérience et me présenter à travers un portfolio interactif.

## 🎯 Pourquoi ce projet ?

J'avais besoin d'un endroit à moi, entièrement maîtrisé, pour :
- **Centraliser mon parcours** : regrouper mes expériences et mes compétences en un seul endroit propre et professionnel.
- **Partager et documenter** : faire évoluer un blog technique pour y consigner ce que j'apprends au quotidien dans mes projets (homelab, dev, etc.).
- **Expérimenter** : me servir de ce site comme d'un terrain de jeu pour tester des interfaces modernes, soigner l'expérience utilisateur et affiner mon propre design system.

## 🚀 Lancer le projet

Prérequis : [Bun](https://bun.sh/) et Node.js 22.12 ou plus récent.

```bash
bun install
cp .env.example .env   # puis adapter les valeurs si besoin
bun dev                # http://localhost:4321
```

| Commande | Rôle |
|---|---|
| `bun dev` | Serveur de développement |
| `bun run build` | Génère le site statique dans `dist/` |
| `bun run preview` | Sert le contenu de `dist/` en local |
| `bun astro check` | Vérifie les types et le frontmatter des articles |

Variables d'environnement (voir `.env.example`) :

- `PUBLIC_SITE_URL` : URL du site, utilisée pour les liens absolus (canonical, sitemap, RSS, images de partage, `robots.txt`).
- `SHOW_DRAFTS` : `true` pour afficher les articles en brouillon (`draft: true`) en développement.

Le site est déployé sur GitHub Pages à chaque push sur `main`. Sur les pull requests, la CI lance uniquement `astro check`.

## ✍️ Blog

Les articles sont rédigés en Markdown et gérés par le système de Content Collections d'Astro.

Chaque article contient notamment :

- un titre
- une description
- une date de publication
- des tags
- une date de mise à jour (facultative)
- un temps de lecture calculé automatiquement
- une image de partage (Open Graph) générée automatiquement à partir du titre et des tags

Le blog propose aussi un flux RSS complet (`/rss.xml`).

Sur la page `/blog/`, on peut chercher un article par texte et le filtrer par tags (plusieurs tags possibles : l'article doit les avoir tous). La recherche porte sur tous les articles, quelle que soit la page : elle s'appuie sur l'index `/search-index.json`, généré au build. Les filtres sont gardés dans l'URL (`/blog/?q=ssh&tags=linux,reseau`).

### Tags

Les tags s'écrivent librement dans le frontmatter : `Réseau`, `reseau` et `RÉSEAU` désignent le même tag. L'orthographe affichée est celle définie dans `src/data/tags.ts` ou, à défaut, la plus utilisée dans les articles. Pensez à y ajouter les nouveaux tags dont l'orthographe compte (accents, majuscules comme `KVM`).

## ✍️ Écrire un article

Les articles du blog sont rédigés en **Markdown** et se trouvent dans le dossier `src/content/blog/`.

### Créer un article

Pour créer un nouvel article, créez un fichier `.md` dans le dossier :

```text
src/content/blog/new-article.md
```

Le plus simple est de partir du modèle `src/templates/blog-post.md`, qui contient le frontmatter et un plan d'article. Le frontmatter minimal est :

```md
---
title: "Titre de l'article"
description: "Description courte de l'article"
pubDate: 2026-09-09
updatedDate:          # facultatif
tags:
  - devops
  - linux
draft: true           # facultatif : masqué en production
---

## Introduction

Votre contenu Markdown ici...
```

Le titre de l'article est déjà affiché en `<h1>` : le contenu commence donc au niveau `##`.

Le nom du fichier est utilisé pour générer l'URL de l'article.

Par exemple :

```text
src/content/blog/docker-compose.md
```

sera accessible à l'adresse :

```text
/blog/docker-compose/
```

Les articles peuvent utiliser les fonctionnalités classiques de Markdown : titres, listes, liens, images, blocs de code, tableaux, etc.


## 📄 Licence

Distribué sous la licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus d'informations.
