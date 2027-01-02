---
title: "kcli : créer des VMs et des clusters Kubernetes en une commande"
description: "Télécharger une image, créer une VM, décrire tout un lab en YAML ou monter un cluster Kubernetes : kcli simplifie la virtualisation au quotidien. Découvre comment il fonctionne et comment l'utiliser avec libvirt."
pubDate: 2027-01-02
tags: ["Virtualisation", "kcli", "libvirt", "Kubernetes", "Infrastructure", "DevOps"]
---

## Introduction

Dans mon article sur [KVM, QEMU et libvirt](/blog/kvm-qemu-libvirt/), on a créé une VM avec `virt-install`. Ça marche, mais il faut penser à tout : l'image, le disque, le réseau, la clé SSH, cloud-init... Et dès qu'on veut **trois VMs identiques**, ou **recréer son lab de zéro** après l'avoir cassé, ça devient vite pénible.

C'est exactement le problème que résout **kcli**. Avec une seule commande, il télécharge une image cloud, crée la VM, injecte ta clé SSH et te laisse t'y connecter. Et il va beaucoup plus loin : décrire tout un environnement en YAML, ou **déployer un cluster Kubernetes complet**.

Dans cet article, on va voir :

- Ce qu'est kcli et avec quoi il fonctionne.
- Comment l'installer et le configurer.
- Comment **créer et gérer des VMs** en ligne de commande.
- Les **profils** et les **plans** pour décrire un lab en YAML.
- Comment **déployer un cluster Kubernetes** pour s'entraîner.

---

## C'est quoi kcli ?

**kcli** est un outil en ligne de commande open source (licence Apache 2.0) créé par **Karim Boumedhel** ([karmab](https://github.com/karmab/kcli) sur GitHub). Sa promesse : offrir **la même expérience, quel que soit le fournisseur de virtualisation** derrière.

Concrètement, la même commande `kcli create vm` fonctionne sur :

- **libvirt** (KVM/QEMU, en local ou sur un hôte distant),
- **Proxmox**, **oVirt**, **vSphere**, **OpenStack**, **KubeVirt**,
- des clouds publics : **AWS**, **Azure**, **GCP**, **IBM Cloud**, **Hetzner Cloud**,
- et même **UTM** sur macOS.

kcli sait aussi déployer des clusters Kubernetes : **kubeadm**, **K3s**, **RKE2**, **OpenShift/OKD**, **MicroShift**, ou les offres managées **EKS**, **AKS** et **GKE**.

### Où se place kcli ?

kcli ne remplace pas libvirt : il se place **au-dessus**, comme `virsh` ou `virt-manager`. Il parle à l'API du fournisseur et automatise tout ce qu'on ferait à la main.

```text
        Toi
         │  kcli create vm ...
         ▼
       kcli  ──── ~/.kcli/ (config, profils, plans)
         │
         ├──► libvirt ──► QEMU/KVM
         ├──► Proxmox
         ├──► AWS / GCP / Azure
         └──► ...
```

### Images cloud et cloud-init

kcli s'appuie sur deux notions qu'il faut avoir en tête :

- **Les images cloud** : des disques système prêts à l'emploi (Fedora, CentOS Stream, Ubuntu, Debian...), publiés par les distributions. Pas d'installation à faire, la VM démarre directement.
- **cloud-init** : l'outil qui configure la VM **à son premier démarrage** (nom d'hôte, clé SSH, réseau, paquets, scripts). kcli génère cette configuration pour toi. Pour les images CoreOS, il utilise **Ignition** avec la même syntaxe.

C'est ce duo qui permet d'avoir une VM prête en quelques secondes, sans jamais passer par un installateur.

---

## Installation

### Prérequis

Pour utiliser kcli avec libvirt, il faut un hôte Linux avec la virtualisation activée (voir [l'article sur KVM](/blog/kvm-qemu-libvirt/) pour le vérifier) et libvirt installé. Sur Fedora, RHEL ou CentOS :

```bash
sudo dnf -y install libvirt libvirt-daemon-driver-qemu qemu-kvm tar
sudo usermod -aG qemu,libvirt $(id -un)
sudo newgrp libvirt
sudo systemctl enable --now libvirtd
```

Sur Debian ou Ubuntu, les paquets équivalents sont `libvirt-daemon-system` et `qemu-kvm`.

### Installer kcli

Le plus simple est le script officiel, qui choisit la bonne méthode selon ta distribution et configure l'autocomplétion :

```bash
curl https://raw.githubusercontent.com/karmab/kcli/main/install.sh | sudo bash
```

Comme toujours avec un `curl | bash`, **lis le script avant de l'exécuter**. Si tu préfères passer par ton gestionnaire de paquets :

```bash
# Fedora / RHEL / CentOS (dépôt COPR)
sudo dnf -y copr enable karmab/kcli
sudo dnf -y install kcli

# Debian / Ubuntu
curl -1sLf https://dl.cloudsmith.io/public/karmab/kcli/cfg/setup/bash.deb.sh | sudo -E bash
sudo apt-get update
sudo apt-get -y install python3-kcli
```

Une image conteneur existe aussi (`quay.io/karmab/kcli`), avec tous les fournisseurs inclus.

> ⚠️ Les paquets n'embarquent que le nécessaire pour **libvirt**. Pour un autre fournisseur, il faut installer sa bibliothèque Python en plus (par exemple `pip3 install proxmoxer` pour Proxmox).

### Pool et réseau par défaut

kcli a besoin d'un **pool de stockage** (où ranger les disques) et d'un **réseau**. Si ton libvirt n'en a pas encore :

```bash
sudo kcli create pool -p /var/lib/libvirt/images default
kcli create network -c 192.168.122.0/24 default
```

---

## Configuration

Toute la configuration de kcli vit dans le dossier **`~/.kcli/`** :

| Fichier | Rôle |
|---|---|
| `config.yml` | Les fournisseurs (appelés *clients*) et les valeurs par défaut |
| `profiles.yml` | Les profils de VMs réutilisables |
| `secrets.yml` | Les mots de passe et tokens, séparés de la config |

Pour un libvirt **local**, il n'y a rien à configurer : kcli se connecte tout seul à `qemu:///system`.

Pour piloter un hôte **distant**, par exemple un serveur de homelab, on le déclare dans `config.yml` :

```yaml
default:
  client: homelab
  numcpus: 2
  memory: 1024

homelab:
  host: 192.168.1.10
  pool: default
```

kcli se connecte alors à libvirt **via SSH**. Il faut donc que ta clé SSH te permette d'y accéder sans mot de passe (si besoin, révise [le guide SSH](/blog/ssh-guide-debutant/)).

Tu peux aussi générer un fichier commenté avec `kcli create host kvm -H 192.168.1.10 homelab`, et choisir le fournisseur d'une commande avec `-C` :

```bash
kcli -C homelab list vm
```

### Garder les secrets hors de la config

Pour un fournisseur qui demande un mot de passe (Proxmox, vSphere...), remplace la valeur par `?secret` dans `config.yml` et mets la vraie valeur dans `~/.kcli/secrets.yml`, avec la même structure. Ton `config.yml` peut alors être versionné sans fuite.

---

## Mise en pratique : gérer des VMs

### Étape 1 - Télécharger une image

On commence par lister les images que kcli sait récupérer, puis on en télécharge une :

```bash
kcli list available-images
kcli download image centos9stream
```

### Étape 2 - Créer une VM

```bash
kcli create vm -i centos9stream vm1
```

C'est tout. kcli crée la VM (par défaut 2 vCPU et 512 Mo de RAM), génère la configuration cloud-init et **injecte ta clé SSH publique**.

Pour changer les ressources, on passe des paramètres avec `-P` :

```bash
kcli create vm -i centos9stream -P memory=2048 -P numcpus=4 -P disks=[20,10] -P nets=[default] vm2
```

Ici, `vm2` a 4 vCPU, 2 Go de RAM, **deux disques** (20 et 10 Go) et une carte sur le réseau `default`. La liste complète des paramètres s'affiche avec `kcli get keywords`.

### Étape 3 - Se connecter et gérer la VM

```bash
kcli list vm          # lister les VMs et leurs IP
kcli ssh vm1          # se connecter en SSH
kcli info vm vm1      # tout savoir sur la VM
kcli console vm vm1   # ouvrir la console graphique
```

Petite astuce : sans nom, `kcli ssh` se connecte à **la dernière VM créée**.

Le cycle de vie est tout aussi simple :

```bash
kcli stop vm vm1
kcli start vm vm1
kcli update vm -P memory=4096 vm1   # modifier la RAM
kcli create snapshot vm -n vm1 avant-upgrade
kcli delete vm vm1
```

### Configurer la VM au démarrage

Grâce à cloud-init, on peut lancer des commandes, exécuter des scripts ou déposer des fichiers **dès la création** :

```bash
# Installer un paquet
kcli create vm -i centos9stream -P cmds=['dnf -y install nginx'] web1

# Exécuter un script local dans la VM
kcli create vm -i centos9stream -P scripts=[setup.sh] web2
```

Les commandes (`cmds`) passent d'abord, puis les scripts. Et les scripts comme les fichiers sont des **templates Jinja2** : on peut y utiliser les paramètres passés avec `-P`.

---

## Les profils : des VMs réutilisables

Taper les mêmes `-P` à chaque fois devient vite lassant. Un **profil** regroupe une configuration sous un nom, dans `~/.kcli/profiles.yml` :

```yaml
petite-centos:
  image: centos9stream
  numcpus: 2
  memory: 2048
  disks:
    - size: 20
  nets:
    - name: default
```

On crée ensuite une VM à partir de ce profil :

```bash
kcli create vm -p petite-centos vm3
```

Un profil peut en **hériter** d'un autre avec `base:`, pour ne changer que ce qui diffère.

---

## Les plans : tout un lab en YAML

C'est la fonctionnalité qui fait vraiment la différence. Un **plan** est un fichier YAML qui décrit **un environnement complet** : des VMs, mais aussi des réseaux, des disques, des profils... On se rapproche de l'**infrastructure as code**.

Voici un petit lab avec un réseau dédié, un serveur web et une base de données :

```yaml
parameters:
  image: centos9stream
  memory: 2048

lab-net:
  type: network
  cidr: 192.168.50.0/24

web:
  image: {{ image }}
  memory: {{ memory }}
  nets:
    - lab-net
  cmds:
    - dnf -y install nginx
    - systemctl enable --now nginx

db:
  image: {{ image }}
  memory: {{ memory }}
  disks:
    - 10
    - 20
  nets:
    - lab-net
  cmds:
    - dnf -y install postgresql-server
```

On remarque trois choses :

- Le bloc **`parameters`** donne des valeurs par défaut, utilisées ensuite avec la syntaxe Jinja2 `{{ ... }}`.
- Un objet sans `type` est une VM, `type: network` crée un réseau.
- Tout le lab tient dans **un seul fichier versionnable**.

On le déploie, en surchargeant un paramètre si besoin :

```bash
kcli create plan -f lab.yml -P memory=4096 monlab
```

Et quand on a fini (ou tout cassé 😅), on supprime **tout l'environnement d'un coup**, réseau compris :

```bash
kcli delete plan monlab
```

Pour voir d'autres exemples, l'auteur maintient un dépôt de plans prêts à l'emploi : [kcli-plan-samples](https://github.com/karmab/kcli-plan-samples).

---

## Déployer un cluster Kubernetes

C'est là que kcli devient vraiment intéressant pour apprendre Kubernetes. Pour préparer une certification comme la **CKA**, il faut pouvoir monter un vrai cluster **kubeadm**, le casser, et recommencer. Avec kcli, ça tient en une commande :

```bash
kcli create kube generic -P ctlplanes=1 -P workers=2 lab
```

`kcli create kube` et `kcli create cluster` sont deux écritures de la même commande. Le type `generic` correspond à un cluster **kubeadm**. kcli crée les VMs, installe les composants, initialise le control plane et fait rejoindre les workers.

Pour voir tous les paramètres disponibles pour un type de cluster :

```bash
kcli info cluster generic
```

Une fois le cluster prêt, kcli range ses fichiers dans `~/.kcli/clusters/lab/`, dont le kubeconfig :

```bash
export KUBECONFIG=$HOME/.kcli/clusters/lab/auth/kubeconfig
kubectl get nodes
```

On peut ensuite ajouter des workers, ou tout supprimer une fois l'entraînement terminé :

```bash
kcli scale kube generic -P workers=3 lab
kcli delete kube lab
```

kcli sait aussi installer des applications sur le cluster (Argo CD, KubeVirt, Istio, Tekton...) : `kcli list apps` donne la liste.

> 💡 Pour enchaîner les entraînements, garde tes paramètres dans un fichier et passe-le avec `--paramfile`. Recréer un cluster propre devient alors une habitude, plus une corvée.

---

## Sécurité et bonnes pratiques

- **Lis les scripts avant de les exécuter**, à commencer par le `install.sh` de l'installation.
- **Sépare les secrets** : `?secret` dans `config.yml`, valeurs réelles dans `secrets.yml`, et ce dernier hors de Git.
- **Utilise des clés SSH** pour les hôtes distants, jamais de mot de passe dans la config.
- **Versionne tes plans** : ils documentent ton lab et le rendent reproductible.
- **Isole tes labs** dans des réseaux dédiés plutôt que de tout mettre sur `default`.
- **Supprime ce que tu n'utilises plus** avec `kcli delete plan`, surtout sur un fournisseur cloud où chaque VM est facturée.

---

## Limites et alternatives

kcli n'est pas la réponse à tout :

- **Le cœur, c'est libvirt.** C'est le fournisseur le mieux couvert. Les autres demandent des dépendances supplémentaires, et certaines fonctions varient d'un fournisseur à l'autre.
- **C'est un projet porté par une seule personne.** Très actif, mais sans la communauté d'un outil comme Terraform.
- **Ce n'est pas un outil de gestion d'état.** Un plan crée un environnement, mais kcli ne compare pas en continu l'état réel à l'état voulu comme le fait Terraform.

Selon le besoin, d'autres outils peuvent être plus adaptés :

| Besoin | Outil |
|---|---|
| Une infrastructure durable, avec gestion d'état | **Terraform / OpenTofu** |
| Configurer des machines existantes | **Ansible** |
| Des VMs de dev sur son poste | **Vagrant** |
| Un cluster Kubernetes jetable en local, sans VM | **kind** ou **minikube** |

Là où kcli brille, c'est pour les **labs jetables et reproductibles** : monter un environnement réaliste en quelques minutes, le casser, et le recréer à l'identique.

---

## Conclusion

kcli ajoute une couche de confort au-dessus de libvirt (et de bien d'autres fournisseurs) :

- Une VM prête à l'emploi en **une commande**, grâce aux images cloud et à cloud-init.
- Des **profils** pour ne plus répéter les mêmes options.
- Des **plans** YAML pour décrire et recréer tout un lab.
- Des **clusters Kubernetes** complets, parfaits pour s'entraîner aux certifications.

La prochaine étape ? Écrire un plan pour ton propre lab, et le recréer de zéro pour vérifier qu'il est vraiment reproductible.

---

## Pour aller plus loin

- [Documentation officielle de kcli](https://kcli.readthedocs.io/)
- [Le dépôt GitHub de kcli](https://github.com/karmab/kcli)
- [Exemples de plans (kcli-plan-samples)](https://github.com/karmab/kcli-plan-samples)
- [KVM, QEMU et libvirt : comprendre la virtualisation sous Linux](/blog/kvm-qemu-libvirt/)
