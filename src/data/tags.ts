/**
 * Orthographe affichée de chaque tag, indexée par sa clé (voir `slugifyTag`).
 *
 * Dans le frontmatter, un tag peut s'écrire librement : « reseau », « Réseau »
 * et « RÉSEAU » désignent le même tag et s'afficheront tous « Réseau ».
 * Un tag absent de cette liste prend l'orthographe la plus utilisée dans les
 * articles.
 */
export const tagLabels: Record<string, string> = {
    "cloud-native": "Cloud Native",
    conteneurs: "Conteneurs",
    developpement: "Développement",
    devops: "DevOps",
    incus: "Incus",
    infrastructure: "Infrastructure",
    kcli: "kcli",
    kubernetes: "Kubernetes",
    kvm: "KVM",
    libvirt: "libvirt",
    linux: "Linux",
    lxc: "LXC",
    lxd: "LXD",
    nginx: "Nginx",
    production: "Production",
    proxmox: "Proxmox",
    proxy: "Proxy",
    qemu: "QEMU",
    reseau: "Réseau",
    "reverse-proxy": "Reverse proxy",
    securite: "Sécurité",
    squid: "Squid",
    ssh: "SSH",
    sysadmin: "Sysadmin",
    virtualisation: "Virtualisation",
};
