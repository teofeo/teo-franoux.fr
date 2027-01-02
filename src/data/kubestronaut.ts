/**
 * Parcours Kubestronaut (CNCF) : les 5 certifications Kubernetes.
 * Mettre à jour `status` au fil des examens : la barre de progression suit.
 */
export type CertStatus = "obtenue" | "en-cours" | "a-venir";

export interface Certification {
    code: string;
    name: string;
    status: CertStatus;
}

export const kubestronaut: { deadline: string; certifications: Certification[] } = {
    deadline: "fin novembre 2027",
    certifications: [
        { code: "KCNA", name: "Kubernetes and Cloud Native Associate", status: "en-cours" },
        { code: "CKA", name: "Certified Kubernetes Administrator", status: "a-venir" },
        { code: "CKAD", name: "Certified Kubernetes Application Developer", status: "a-venir" },
        { code: "KCSA", name: "Kubernetes and Cloud Native Security Associate", status: "a-venir" },
        { code: "CKS", name: "Certified Kubernetes Security Specialist", status: "a-venir" },
    ],
};

export const statusLabels: Record<CertStatus, string> = {
    obtenue: "Obtenue",
    "en-cours": "En préparation",
    "a-venir": "À venir",
};

/** Statut façon `kubectl get pods`, pour les terminaux (hero, image de partage). */
export const kubectlStatus: Record<CertStatus, string> = {
    obtenue: "Completed",
    "en-cours": "Running",
    "a-venir": "Pending",
};
