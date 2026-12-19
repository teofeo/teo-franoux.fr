/**
 * Ma stack technique, affichée dans le hero, l'image de partage (OG) et
 * l'aperçu du homelab. `homelab: true` = utilisé dans mon homelab.
 */
export const stack = [
    { name: "Linux", homelab: true },
    { name: "Proxmox", homelab: true },
    { name: "Terraform", homelab: true },
    { name: "Ansible", homelab: true },
    { name: "Docker", homelab: true },
    { name: "Kubernetes", homelab: true },
    { name: "AWS", homelab: false },
] as const;

export const homelabStack = stack.filter((tech) => tech.homelab);
