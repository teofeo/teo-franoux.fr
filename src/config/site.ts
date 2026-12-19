import { Github, Linkedin } from "lucide-astro";

export const siteConfig = {
  name: "Téo Franoux",
  title: "Téo Franoux - DevOps & Infrastructure",
  description:
    "Portfolio personnel de Téo Franoux, étudiant en informatique passionné par le DevOps et l'Infrastructure.",
  url: "https://teo-franoux.fr",

  author: {
    name: "Téo Franoux",
  },

  email: "teo.franoux@epitech.eu",

  social: {
    github: "https://github.com/teofeo",
    linkedin: "https://www.linkedin.com/in/t%C3%A9o-franoux/",
  },
} as const;

/** Liens vers les réseaux, utilisés dans le footer et sur la page Contact. */
export const socialLinks = [
  { name: "GitHub", url: siteConfig.social.github, icon: Github },
  { name: "LinkedIn", url: siteConfig.social.linkedin, icon: Linkedin },
] as const;

/** URL lisible : sans protocole, sans « www. », sans slash final et décodée. */
export const displayUrl = (url: string) =>
  decodeURI(url).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
