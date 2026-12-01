// Curriculum registry: station metadata only (content lives in lessons/).
// The tutor can reorder or hide stations here (and later through an override).
import type { Etape, StationMeta } from '../domain/types.ts'

export const ETAPES: Etape[] = [
  { id: 0, title: 'Départ', subtitle: 'Un échauffement en mini-jeux pour savoir par où commencer' },
  { id: 1, title: 'Fondations', subtitle: 'Python, tables et algorithmes de Première' },
  { id: 2, title: 'Programmation', subtitle: 'Récursivité, objets, mise au point, calculabilité' },
  { id: 3, title: 'Structures', subtitle: 'Structures linéaires, arbres et graphes' },
  { id: 4, title: 'Algorithmique', subtitle: 'Parcours, diviser pour régner, programmation dynamique' },
  { id: 5, title: 'Données', subtitle: 'Modèle relationnel et SQL' },
  { id: 6, title: 'Systèmes', subtitle: 'Architecture, processus, réseaux et sécurité' },
  { id: 7, title: 'Bac', subtitle: 'Épreuve pratique et épreuve écrite' },
]

const T = 'Programme de Terminale'
const P = 'Programme de Première'

export const STATIONS: StationMeta[] = [
  { id: 'diagnostic', title: 'Échauffement : mini-jeux', etape: 0, tag: 'C', session: '1', programme: 'Complément : mini-jeux tirés de la vie courante pour repérer ce qui est déjà connu (non noté)', minutes: 10 },
  { id: 'python-bases', title: 'Python (1) : fonctions, conditions, boucles', etape: 1, tag: 'P', session: '1', programme: `${P} · Langages et programmation : constructions élémentaires (fonctions, conditions, boucles, listes)`, minutes: 45 },
  { id: 'python-tests', title: 'Python (2) : spécifier, tester, déboguer', etape: 1, tag: 'P', session: 'autonomie', programme: `${P} · Langages et programmation : spécification, mise au point — prolongé en Terminale (gestion des bugs)`, minutes: 45 },
  { id: 'tables-dicts', title: 'Tuples, dictionnaires et tables', etape: 1, tag: 'P/T', session: '2', programme: `${P} · Types construits, Traitement de données en tables — ${T} · Dictionnaires, index et clé`, minutes: 90 },
  { id: 'recherche-tri', title: 'Recherche, tri et complexité', etape: 1, tag: 'P', session: '2', programme: `${P} · Algorithmique (parcours séquentiel, tris, dichotomie) — ${T} · coût n, n log₂ n, n²`, minutes: 90 },
  { id: 'recursivite', title: 'Récursivité', etape: 2, tag: 'T', session: '3', programme: `${T} · Langages et programmation : récursivité`, minutes: 90 },
  { id: 'modularite-poo', title: 'Modularité, classes et paradigmes', etape: 2, tag: 'T', session: '4', programme: `${T} · Modularité, paradigmes ; Structures de données : vocabulaire objet`, minutes: 90 },
  { id: 'mise-au-point', title: 'Mise au point et gestion des bugs', etape: 2, tag: 'T', session: 'autonomie', programme: `${T} · Langages et programmation : mise au point, gestion des bugs`, minutes: 60 },
  { id: 'calculabilite', title: 'Calculabilité et décidabilité', etape: 2, tag: 'T', session: '13', programme: `${T} · Programme en tant que donnée, calculabilité, décidabilité`, minutes: 60 },
  { id: 'piles-files', title: 'Piles et files, interface vs implémentation', etape: 3, tag: 'T', session: '5', programme: `${T} · Structures de données : interface et implémentation ; listes, piles, files`, minutes: 75 },
  { id: 'listes-chainees', title: 'Listes chaînées', etape: 3, tag: 'T', session: '5', programme: `${T} · Structures de données : structures linéaires`, minutes: 60 },
  { id: 'arbres', title: 'Arbres binaires', etape: 3, tag: 'T', session: '6', programme: `${T} · Arbres binaires ; algorithmes sur les arbres`, minutes: 75 },
  { id: 'abr', title: 'Arbres binaires de recherche', etape: 3, tag: 'T', session: '6', programme: `${T} · Algorithmes sur les arbres binaires de recherche`, minutes: 60 },
  { id: 'graphes', title: 'Graphes : modélisation et représentations', etape: 3, tag: 'T', session: '7', programme: `${T} · Graphes : structures relationnelles`, minutes: 60 },
  { id: 'parcours-graphes', title: 'Parcours de graphes, cycles, chemins', etape: 4, tag: 'T', session: '7', programme: `${T} · Algorithmes sur les graphes`, minutes: 75 },
  { id: 'diviser-regner', title: 'Diviser pour régner', etape: 4, tag: 'T', session: '8', programme: `${T} · Méthode « diviser pour régner »`, minutes: 75 },
  { id: 'prog-dynamique', title: 'Programmation dynamique', etape: 4, tag: 'T', session: '9', programme: `${T} · Programmation dynamique`, minutes: 90 },
  { id: 'recherche-textuelle', title: 'Recherche textuelle (Boyer-Moore)', etape: 4, tag: 'T', session: '14', programme: `${T} · Recherche textuelle`, minutes: 60 },
  { id: 'modele-relationnel', title: 'Modèle relationnel et SGBD', etape: 5, tag: 'T', session: '10', programme: `${T} · Bases de données : modèle relationnel, SGBD`, minutes: 60 },
  { id: 'sql-bases', title: 'SQL : SELECT, WHERE, ORDER BY, DISTINCT, agrégats', etape: 5, tag: 'T', session: '10', programme: `${T} · Langage SQL (requêtes d’interrogation)`, minutes: 75 },
  { id: 'sql-jointures', title: 'SQL : JOIN, INSERT, UPDATE, DELETE', etape: 5, tag: 'T', session: '11', programme: `${T} · Langage SQL (jointures et mises à jour)`, minutes: 75 },
  { id: 'architecture', title: 'Architecture, systèmes sur puce', etape: 6, tag: 'P/T', session: '12', programme: `${P} · Architectures matérielles — ${T} · Composants intégrés d’un système sur puce`, minutes: 45, school: 'Chapitre 5' },
  { id: 'os-processus', title: 'Processus et interblocage', etape: 6, tag: 'T', session: '12', programme: `${T} · Gestion des processus et des ressources`, minutes: 75, school: 'Chapitre 6' },
  { id: 'reseaux', title: 'Paquets, TCP, bit alterné', etape: 6, tag: 'P/T', session: '12', programme: `${P} · Transmission de données dans un réseau — ${T} · routage des paquets, TCP`, minutes: 45 },
  { id: 'routage', title: 'Routage RIP / OSPF', etape: 6, tag: 'T', session: '12', programme: `${T} · Protocoles de routage`, minutes: 60 },
  { id: 'securisation', title: 'Chiffrement symétrique/asymétrique, HTTPS', etape: 6, tag: 'T', session: '13', programme: `${T} · Sécurisation des communications`, minutes: 60 },
  { id: 'pratique-bac', title: "Simulateur d'épreuve pratique", etape: 7, tag: 'C', session: '14+', programme: 'Complément : préparation à l’épreuve pratique (1 h sur machine)', minutes: 60 },
  { id: 'ecrit-bac', title: 'Épreuve écrite et révisions', etape: 7, tag: 'C', session: '15+', programme: 'Complément : préparation à l’épreuve écrite (3 h 30)', minutes: 90 },
]

export const ORIGIN_LABELS: Record<StationMeta['tag'], string> = {
  T: 'Programme Terminale',
  P: 'Prérequis Première',
  'P/T': 'Première → Terminale',
  C: 'Complément',
}

/** Stations in teaching order, without hidden ones. */
export function visibleStations(): StationMeta[] {
  return STATIONS.filter((s) => !s.hidden)
}

export function stationMeta(id: string): StationMeta | undefined {
  return STATIONS.find((s) => s.id === id)
}

export const STATION_ORDER: string[] = STATIONS.map((s) => s.id)
