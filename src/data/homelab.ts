import { Boxes, Network, Server, Terminal, Workflow } from "lucide-astro";

/** Contenu de la page /homelab/ et de l'aperçu sur l'accueil. */

export const hardware = {
    name: "Minisforum MS-A2",
    cpu: "Ryzen 9 9955HX",
    hypervisor: "Proxmox VE",
    specs: [
        { value: "16", label: "cœurs CPU" },
        { value: "32", label: "threads" },
        { value: "96 Go", label: "de RAM" },
        { value: "2 To", label: "de stockage" },
    ],
};

/** Ce que le homelab m'apprend (section « Pourquoi ? »). */
export const goals = [
    {
        icon: Terminal,
        title: "Comprendre les systèmes",
        description: "Linux, processus, services, permissions, SSH et fonctionnement des machines.",
    },
    {
        icon: Network,
        title: "Comprendre le réseau",
        description: "Communication entre machines, adressage, DNS et exposition des services.",
    },
    {
        icon: Workflow,
        title: "Automatiser",
        description:
            "Remplacer progressivement les opérations manuelles par du code versionné et reproductible.",
    },
];

/** Expérimentations en cours, avec les outils utilisés. */
export const experiments = [
    {
        icon: Server,
        title: "Déployer une nouvelle machine",
        description: "Créer et configurer des machines virtuelles sans refaire manuellement chaque étape.",
        tools: ["Proxmox", "Terraform", "Ansible"],
    },
    {
        icon: Network,
        title: "Donner des noms aux machines",
        description:
            "Mettre en place un réseau interne où les machines et services sont accessibles par leur nom plutôt que par leur adresse IP.",
        tools: ["DNS", "Réseau"],
    },
    {
        icon: Boxes,
        title: "Expérimenter avec les conteneurs",
        description: "Comprendre comment déployer et faire évoluer des applications conteneurisées.",
        tools: ["Docker", "K3s"],
    },
];

/** Méthode de travail (section « Méthode »). */
export const workflowSteps = [
    "Tester une idée",
    "Comprendre ce qui se passe",
    "Automatiser ce qui fonctionne",
    "Repartir de zéro si nécessaire",
];

/** Domaines couverts, affichés sous le serveur dans l'aperçu de l'accueil. */
export const domains = [
    { icon: Network, title: "Networking", items: ["DNS", "VLAN", "Routing"] },
    { icon: Boxes, title: "Sysadmin", items: ["Linux", "VMs", "Storage"] },
    { icon: Workflow, title: "DevOps", items: ["Terraform", "Ansible", "Docker"] },
];
