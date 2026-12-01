import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Suit le chapitre 5 du lycée : « Architecture matérielle : les systèmes sur puce (SoC) »
// et l'activité « Qu'y a-t-il dans mon smartphone ? ».
export const architecture: Lesson = {
  id: 'architecture',

  objectives: [
    'Expliquer pourquoi un smartphone regroupe ses composants sur une seule puce.',
    'Distinguer un microcontrôleur d’un système sur puce (SoC).',
    'Citer les composants d’un SoC et le rôle de chacun.',
    'Relier le SoC à l’architecture de von Neumann vue en Première.',
    'Donner les avantages et les inconvénients de l’intégration.',
  ],

  intro: [
    { t: 'p', text: 'Ton PC de bureau, c’est une **grande maison** : chaque pièce est séparée. Ton smartphone, c’est un **studio** : tout tient dans quelques mètres carrés.' },
    { t: 'visual', id: 'pc-vs-soc' },
    { t: 'p', text: 'Pourquoi tout serrer ? Un appareil nomade a **trois ennemis** :' },
    { t: 'cards', cols: 3, items: [
      { icon: 'Smartphone', title: 'La taille', text: 'Ça doit tenir dans la poche.', tone: 'signal' },
      { icon: 'BatteryCharging', title: 'La batterie', text: 'Consommer le moins possible.', tone: 'ok' },
      { icon: 'Thermometer', title: 'La chaleur', text: 'Pas de place pour un ventilateur.', tone: 'bad' },
    ] },
    { t: 'key', text: 'Rapprocher les composants sur **une seule puce** règle les trois problèmes d’un coup : c’est le **système sur puce** (SoC).' },
  ],

  course: [
    { t: 'h', text: '1. Microcontrôleur ou système sur puce ?' },
    { t: 'versus',
      left: { title: 'Microcontrôleur', subtitle: 'l’employé spécialisé', icon: 'WashingMachine', tone: 'violet', items: [
        'Processeur simple + un peu de mémoire + entrées/sorties',
        '**Un seul programme**, une tâche précise',
        'Lave-linge, télécommande, micro:bit, Arduino',
      ] },
      right: { title: 'Système sur puce', subtitle: 'l’entreprise entière', icon: 'Smartphone', tone: 'signal', items: [
        'Un **ordinateur complet** : CPU multi-cœurs, GPU, mémoires, radio…',
        'Un **système d’exploitation** : Android, iOS, Linux',
        'Smartphone, tablette, Raspberry Pi, console portable',
      ] },
    },
    { t: 'key', text: '**SoC** = System on a Chip : tous les composants d’un ordinateur complet sur **une seule puce**. Exemples : Apple A17 Pro, Snapdragon, Exynos, Google Tensor… presque tous en architecture **ARM**.' },

    { t: 'h', text: '2. Dans la puce : les 3 C et les 2 gardiens' },
    { t: 'p', text: 'Dix blocs, quatre couleurs : ceux qui **Calculent**, ceux qui **Conservent**, ceux qui **Communiquent**, et deux **gardiens**.' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Cpu', title: 'CPU', text: 'Exécute les instructions. Cœurs costauds + cœurs économes.', tone: 'signal', badge: 'Calculer' },
      { icon: 'Gamepad2', title: 'GPU', text: 'Calcule les images (jeux 3D) : plein de petits calculs en parallèle.', tone: 'signal', badge: 'Calculer' },
      { icon: 'Brain', title: 'NPU', text: 'Intelligence artificielle : visage, voix, photo.', tone: 'signal', badge: 'Calculer' },
      { icon: 'Clapperboard', title: 'Contrôleurs vidéo', text: 'Écran, photos (**ISP**), vidéos (**codec**).', tone: 'signal', badge: 'Calculer' },
      { icon: 'MemoryStick', title: 'Caches / SRAM', text: 'Mini-mémoires ultra-rapides, collées aux cœurs.', tone: 'violet', badge: 'Conserver' },
      { icon: 'Link', title: 'Contrôleur mémoire', text: 'Le lien avec la RAM, qui reste hors de la puce.', tone: 'violet', badge: 'Conserver' },
      { icon: 'Wifi', title: 'Interfaces radio', text: '4G/5G, Wi-Fi, Bluetooth, GPS.', tone: 'xp', badge: 'Communiquer' },
      { icon: 'Usb', title: 'Interfaces filaires', text: 'USB, stockage, capteurs.', tone: 'xp', badge: 'Communiquer' },
      { icon: 'BatteryCharging', title: 'Gestion d’énergie', text: '**Éteint** les blocs qui ne servent pas.', tone: 'ok', badge: 'Gardien' },
      { icon: 'Waypoints', title: 'Réseau sur puce (NoC)', text: 'Relie tous les blocs : le réseau routier de la puce.', tone: 'ok', badge: 'Gardien' },
    ] },
    { t: 'cards', cols: 2, items: [
      { icon: 'Flame', title: 'Cœurs performants', text: 'Pour les tâches lourdes : jeu, montage vidéo.', tone: 'warn' },
      { icon: 'Leaf', title: 'Cœurs économes', text: 'Pour un SMS ou la musique : la batterie dit merci.', tone: 'ok' },
    ] },
    { t: 'key', text: 'Pas besoin d’un moteur de Formule 1 pour lire un SMS : on n’allume les gros cœurs que quand il le faut.' },

    { t: 'h', text: '3. Von Neumann est toujours là' },
    { t: 'mapping', head: ['Von Neumann (Première)', 'Dans le SoC'], rows: [
      ['Unité de contrôle + UAL', 'Les cœurs du CPU'],
      ['Mémoire', 'Caches, RAM, stockage'],
      ['Entrées-sorties', 'Interfaces + contrôleurs vidéo'],
      ['Bus', 'Réseau sur puce (NoC)'],
    ] },
    { t: 'key', text: 'Nouveau par rapport à von Neumann : **plusieurs cœurs**, des **accélérateurs** spécialisés (GPU, NPU, codec) et la **gestion d’énergie**.' },
    { t: 'p', text: '**Exemple : regarder une vidéo en 4G.** Chaque bloc fait sa part, comme une chaîne :' },
    { t: 'flow', steps: [
      { icon: 'Radio', title: 'Modem 4G', text: 'reçoit les données', tone: 'xp' },
      { icon: 'Clapperboard', title: 'Décodeur vidéo', text: 'les transforme en images', tone: 'signal' },
      { icon: 'Tv', title: 'Contrôleur d’affichage', text: 'les envoie à l’écran', tone: 'signal' },
      { icon: 'BatteryCharging', title: 'Gestion d’énergie', text: 'éteint GPU et NPU', tone: 'ok' },
    ], caption: 'Pendant ce temps, le CPU se repose. Essaie ce scénario sur la puce interactive (Exemples visuels).' },

    { t: 'h', text: '4. Avantages et inconvénients' },
    { t: 'versus',
      left: { title: 'Avantages', subtitle: 'rapide · économe · petit', icon: 'Rocket', tone: 'ok', items: [
        '**Vitesse** : quelques mm entre les blocs, mémoire partagée',
        '**Consommation** : trajets courts, blocs spécialisés, blocs inutiles éteints',
        '**Taille et coût** : compact, pas cher en grande série',
      ] },
      right: { title: 'Inconvénients', subtitle: 'figé · fragile · cher · chaud', icon: 'Ban', tone: 'bad', items: [
        '**Aucune évolution** : pas de RAM en plus, pas de nouveau GPU',
        '**Une panne d’un bloc** = toute la puce hors service',
        '**Conception très coûteuse** : rentable seulement en très grande série',
        '**Chaleur concentrée** : la puce ralentit quand elle chauffe',
      ] },
    },
    { t: 'key', text: 'Le studio : tout est proche (**rapide, économe**), mais on ne peut pas pousser les murs (**aucune évolution**), et si la plomberie lâche, tout l’appartement est inondé (**une panne = toute la puce**).' },

    { t: 'h', text: '5. Quelques repères' },
    { t: 'timeline', items: [
      { date: '1945', title: 'Architecture de von Neumann', text: 'Processeur, mémoire, entrées-sorties, bus.' },
      { date: '1958', title: 'Premier circuit intégré', text: 'Jack Kilby, Texas Instruments.' },
      { date: '1965', title: 'Loi de Moore', text: 'Gordon Moore prédit le doublement régulier du nombre de transistors.' },
      { date: '1971', title: 'Intel 4004, premier microprocesseur', text: 'Environ **2 300** transistors.' },
      { date: '1985', title: 'Premier processeur ARM', text: 'L’architecture de la plupart des smartphones d’aujourd’hui.' },
      { date: '2023', title: 'Apple A17 Pro', text: 'Environ **19 milliards** de transistors, gravé en « 3 nm ».' },
    ] },
    { t: 'cards', cols: 3, items: [
      { icon: 'Zap', title: 'Transistor', text: 'Un interrupteur miniature : la brique de base de toute puce.', tone: 'xp' },
      { icon: 'Activity', title: 'Loi de Moore', text: 'Transistors × 2 tous les **2 ans** environ. Elle ralentit aujourd’hui.', tone: 'violet' },
      { icon: 'Microchip', title: 'Gravure « 3 nm »', text: 'Graver plus fin : **plus de transistors** et **moins de consommation**.', tone: 'signal' },
    ] },
  ],

  definitions: [
    { term: 'Circuit intégré (puce)', def: 'Composant électronique qui regroupe de très nombreux transistors gravés sur un petit morceau de silicium.' },
    { term: 'Transistor', def: 'Interrupteur électronique miniature, brique de base des processeurs et des mémoires.' },
    { term: 'Microcontrôleur', def: 'Circuit intégré simple (processeur, un peu de mémoire, entrées/sorties) qui exécute un seul programme dédié à une tâche.' },
    { term: 'SoC (système sur puce)', def: 'Circuit intégré qui regroupe sur une seule puce tous les composants d’un système informatique complet, capable de faire tourner un système d’exploitation.' },
    { term: 'CPU', def: 'Processeur central : exécute les instructions des programmes ; souvent plusieurs cœurs.' },
    { term: 'GPU', def: 'Accélérateur graphique : calcule les images grâce à de nombreux calculs simples en parallèle.' },
    { term: 'NPU', def: 'Accélérateur spécialisé dans les calculs d’intelligence artificielle.' },
    { term: 'Cache / SRAM', def: 'Petite mémoire très rapide placée au plus près des cœurs de calcul.' },
    { term: 'Réseau sur puce (NoC)', def: 'Réseau d’interconnexion qui relie tous les blocs d’un SoC (l’équivalent du bus).' },
    { term: 'Loi de Moore', def: 'Observation (1965, révisée en 1975) : le nombre de transistors d’une puce double environ tous les deux ans.' },
  ],

  retenir: [
    'Un **SoC** intègre sur une seule puce le CPU, les mémoires locales, le GPU, le NPU, les interfaces radio et filaires, les contrôleurs vidéo et la gestion d’énergie, reliés par un **réseau sur puce**.',
    'Les **3 C** : Calculer (CPU, GPU, NPU, vidéo), Conserver (caches, contrôleur mémoire), Communiquer (radio, filaire) + 2 gardiens (énergie, NoC).',
    'Microcontrôleur = **une seule tâche** (lave-linge) ; SoC = **un ordinateur complet** avec un système d’exploitation (smartphone).',
    'Avantages : **rapide, économe, petit et pas cher** en grande série. Inconvénients : **aucune évolution**, une panne = toute la puce, conception coûteuse, chaleur concentrée.',
    'C’est toujours **von Neumann** (cœurs, mémoire, entrées-sorties, bus → NoC), avec en plus plusieurs cœurs, des accélérateurs et la gestion d’énergie.',
  ],

  visuals: [
    { t: 'p', text: 'Voici le SoC d’un smartphone. Clique sur un bloc pour connaître son rôle, puis lance un **scénario** : seuls les blocs utiles restent allumés, la gestion d’énergie éteint les autres.' },
    { t: 'visual', id: 'soc-smartphone', caption: 'Défi : avant de cliquer sur un scénario, devine quels blocs vont rester allumés.' },
  ],

  guided: [
    {
      kind: 'sort', id: 'micro-ou-soc', title: 'Microcontrôleur ou SoC ?',
      prompt: 'Range chaque objet ou caractéristique dans la bonne boîte.',
      boxes: ['Microcontrôleur', 'Système sur puce (SoC)'],
      items: [
        { text: 'Lave-linge', box: 0 },
        { text: 'Télécommande de télé', box: 0 },
        { text: 'Carte micro:bit', box: 0 },
        { text: 'Smartphone', box: 1 },
        { text: 'Raspberry Pi', box: 1 },
        { text: 'Console portable', box: 1 },
        { text: 'Un seul programme, une tâche précise', box: 0 },
        { text: 'Fait tourner Android ou iOS', box: 1 },
      ],
      tags: ['microcontroleur'],
      hints: ['Pose-toi la question : l’appareil a-t-il un vrai système d’exploitation avec des applications ?'],
      explanation: 'Le microcontrôleur exécute **un seul programme** dédié (laver le linge, envoyer un signal infrarouge). Le SoC est un **ordinateur complet** : il fait tourner un système d’exploitation et de nombreuses applications.',
    },
    {
      kind: 'match', id: 'blocs-roles', title: 'Chaque bloc à son poste',
      prompt: 'Relie chaque composant du SoC à son rôle.',
      columns: ['Composant', 'Rôle'],
      pairs: [
        ['CPU', 'Exécute les instructions des programmes'],
        ['GPU', 'Calcule les images, notamment des jeux 3D'],
        ['NPU', 'Reconnaît ton visage ou ta voix'],
        ['Cache / SRAM', 'Petite mémoire très rapide près des cœurs'],
        ['Interfaces radio', '4G/5G, Wi-Fi, Bluetooth, GPS'],
        ['Gestion d’énergie', 'Éteint les blocs qui ne servent pas'],
      ],
      tags: ['composants-soc'],
      hints: ['Le « G » de GPU veut dire « Graphics », le « N » de NPU vient de « Neural » (réseaux de neurones, donc IA).'],
      explanation: 'CPU = exécuter, GPU = images, NPU = intelligence artificielle, cache = mémoire rapide, radio = communications sans fil, gestion d’énergie = économiser la batterie.',
    },
    {
      kind: 'sort', id: 'trois-c', title: 'Les 3 C',
      prompt: 'Comme dans l’activité du lycée : range chaque bloc selon qu’il sert à **calculer**, à **mémoriser** ou à **communiquer**.',
      boxes: ['Calculer', 'Mémoriser', 'Communiquer'],
      items: [
        { text: 'CPU', box: 0 },
        { text: 'GPU', box: 0 },
        { text: 'NPU', box: 0 },
        { text: 'Cache', box: 1 },
        { text: 'SRAM', box: 1 },
        { text: 'Contrôleur mémoire', box: 1 },
        { text: 'Modem 5G', box: 2 },
        { text: 'Wi-Fi et Bluetooth', box: 2 },
        { text: 'Port USB', box: 2 },
      ],
      tags: ['composants-soc'],
      hints: ['Le contrôleur mémoire ne calcule pas : il fait le lien avec la RAM.'],
      explanation: 'Calculer : CPU, GPU, NPU. Mémoriser : caches, SRAM et le contrôleur qui gère l’accès à la RAM. Communiquer : radio (modem, Wi-Fi, Bluetooth) et interfaces filaires (USB).',
    },
    {
      kind: 'qcm', id: 'qui-suis-je', title: 'Qui suis-je ?',
      prompt: '« Pendant que tu regardes une série en 4G, c’est moi qui transforme les données reçues en images. Grâce à moi, le CPU peut faire la sieste. » Qui suis-je ?',
      options: ['Le GPU', 'Le décodeur vidéo (codec)', 'Le NPU', 'Le contrôleur mémoire'],
      answer: 1,
      tags: ['composants-soc'],
      hints: ['Relis l’exemple « regarder une vidéo en 4G » du cours.'],
      explanation: 'Le **décodeur vidéo** (codec), dans les contrôleurs vidéo, est un bloc spécialisé : il décode la vidéo bien plus efficacement que le CPU. Le GPU et le NPU sont même éteints pendant ce temps.',
    },
    {
      kind: 'match', id: 'von-neumann', title: 'Von Neumann dans ma poche',
      prompt: 'Retrouve chaque élément de l’architecture de von Neumann (Première) dans le SoC.',
      columns: ['Von Neumann', 'Dans le SoC'],
      pairs: [
        ['Unité de contrôle et UAL', 'Les cœurs du CPU'],
        ['Mémoire', 'Caches, RAM, stockage'],
        ['Entrées-sorties', 'Interfaces et contrôleurs vidéo'],
        ['Bus', 'Réseau sur puce (NoC)'],
      ],
      tags: ['von-neumann'],
      hints: ['Le bus transporte les données entre les éléments : quel bloc « relie tous les blocs » ?'],
      explanation: 'Le SoC garde les quatre éléments de von Neumann. Ce qu’il ajoute : plusieurs cœurs, des accélérateurs (GPU, NPU, codec) et une gestion de l’énergie.',
    },
    {
      kind: 'short', id: 'sigle-soc', title: 'Le sigle',
      prompt: 'Que signifie le sigle **SoC** ? (en anglais ou en français)',
      accept: ['System on a Chip', 'System on Chip', 'système sur puce', 'systeme sur puce', 'un système sur puce', 'système sur une puce'],
      placeholder: 'S… on a C…',
      tags: ['soc'],
      hints: ['En anglais : System on a …'],
      explanation: 'SoC = **System on a Chip**, système sur puce : un système informatique complet sur une seule puce.',
    },
  ],

  playground: {
    starter: py`
# La loi de Moore : le nombre de transistors double environ tous les 2 ans.
annee = 1971
transistors = 2300          # Intel 4004, le premier microprocesseur

while annee < 2023:
    annee = annee + 2
    transistors = transistors * 2

print("Prévision de Moore pour", annee, ":", transistors, "transistors")
print("Réalité, Apple A17 Pro (2023) : environ 19 000 000 000 transistors")
`,
    ideas: [
      'Lance le programme : la prévision est-elle au-dessus ou en dessous de la réalité ? Qu’est-ce que ça dit de la loi de Moore aujourd’hui ?',
      'Ajoute un `print` dans la boucle pour afficher chaque année et le nombre de transistors.',
      'Modifie le programme pour trouver en quelle année on aurait dû dépasser 1 milliard de transistors.',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'moore', title: 'Prévoir avec la loi de Moore',
      prompt: 'Écris `moore(n0, annees)` qui renvoie le nombre de transistors prévu après `annees` années, en partant de `n0` transistors, si le nombre **double tous les 2 ans**.\n\nOn ne compte que les doublements complets : après 3 ans, il n’y a eu qu’un doublement.',
      starter: py`
def moore(n0, annees):
    """Renvoie le nombre de transistors après annees années
    (doublement tous les 2 ans, doublements complets seulement)."""
    pass
`,
      solution: py`
def moore(n0, annees):
    """Renvoie le nombre de transistors après annees années
    (doublement tous les 2 ans, doublements complets seulement)."""
    n = n0
    for _ in range(annees // 2):
        n = n * 2
    return n
`,
      tests: [
        { label: 'moore(2300, 0) vaut 2300', expr: 'moore(2300, 0)', expected: '2300' },
        { label: 'moore(2300, 2) vaut 4600', expr: 'moore(2300, 2)', expected: '4600' },
        { label: 'moore(2300, 3) : un seul doublement', expr: 'moore(2300, 3)', expected: '4600' },
        { label: 'moore(1000, 10) vaut 32000', expr: 'moore(1000, 10)', expected: '32000' },
        { label: 'moore(2300, 52) (de 1971 à 2023)', expr: 'moore(2300, 52)', expected: '2300 * 2**26' },
      ],
      tags: ['moore', 'boucles'],
      hints: ['Combien de doublements en `annees` années ? Pense à la division entière `//`.', 'Une boucle `for _ in range(nb_doublements):` qui multiplie par 2 à chaque tour.'],
      explanation: 'Il y a `annees // 2` doublements complets, donc le résultat est `n0 * 2 ** (annees // 2)`. Pour 1971 → 2023, on obtient environ 154 milliards, bien plus que les 19 milliards réels : la loi de Moore a ralenti.',
    },
    {
      kind: 'code', id: 'consommation', title: 'Le gardien de la batterie',
      prompt: 'La gestion d’énergie connaît la consommation de chaque bloc (en milliwatts), stockée dans un dictionnaire, par exemple :\n\n`conso = {"CPU": 900, "GPU": 1200, "NPU": 400, "modem": 600, "video": 150}`\n\nÉcris `consommation(conso, allumes)` qui renvoie la consommation totale des blocs dont le nom est dans la liste `allumes` (les autres sont éteints).',
      starter: py`
def consommation(conso, allumes):
    """Renvoie la somme des consommations des blocs allumés."""
    total = 0
    for bloc in conso:
        total = total + conso[bloc]
    return total
`,
      solution: py`
def consommation(conso, allumes):
    """Renvoie la somme des consommations des blocs allumés."""
    total = 0
    for bloc in allumes:
        total = total + conso[bloc]
    return total
`,
      tests: [
        { label: 'vidéo en 4G', setup: 'conso = {"CPU": 900, "GPU": 1200, "NPU": 400, "modem": 600, "video": 150}', expr: 'consommation(conso, ["modem", "video"])', expected: '750' },
        { label: 'jeu 3D', setup: 'conso = {"CPU": 900, "GPU": 1200, "NPU": 400, "modem": 600, "video": 150}', expr: 'consommation(conso, ["CPU", "GPU", "video"])', expected: '2250' },
        { label: 'tout éteint', setup: 'conso = {"CPU": 900, "GPU": 1200}', expr: 'consommation(conso, [])', expected: '0' },
      ],
      tags: ['energie', 'dictionnaires'],
      debug: true,
      hints: ['Le code de départ additionne **tous** les blocs. Sur quelle collection faut-il plutôt boucler ?'],
      explanation: 'On parcourt la liste `allumes` et on lit la consommation de chaque bloc dans le dictionnaire. C’est exactement le travail de la gestion d’énergie : les blocs éteints ne coûtent rien, d’où l’intérêt de les couper.',
    },
    {
      kind: 'sort', id: 'pour-contre', title: 'Pour ou contre le SoC ?',
      prompt: 'Range chaque affirmation : avantage ou inconvénient de l’intégration sur une seule puce ?',
      boxes: ['Avantage', 'Inconvénient'],
      items: [
        { text: 'Les données circulent plus vite entre les blocs', box: 0 },
        { text: 'On peut éteindre les blocs inutilisés', box: 0 },
        { text: 'Très compact et peu cher en grande série', box: 0 },
        { text: 'Impossible d’ajouter de la RAM', box: 1 },
        { text: 'Un bloc en panne rend la puce inutilisable', box: 1 },
        { text: 'Conception très coûteuse', box: 1 },
        { text: 'La chaleur est concentrée au même endroit', box: 1 },
      ],
      tags: ['avantages-soc'],
      hints: ['Pense au studio étudiant : tout est proche (avantage), mais on ne peut pas pousser les murs (inconvénient).'],
      explanation: 'Avantages : **vitesse**, **consommation**, **taille et coût**. Inconvénients : **aucune évolution**, **panne globale**, **conception chère**, **chaleur concentrée**.',
    },
    {
      kind: 'qcm', id: 'pourquoi-integrer', title: 'Pourquoi tout mettre sur la même puce ?',
      prompt: 'Pourquoi intègre-t-on le GPU, le modem et le NPU dans la même puce que le CPU plutôt que sur des puces séparées ?',
      options: [
        'Pour pouvoir les remplacer plus facilement',
        'Parce que des trajets courts rendent les échanges plus rapides et moins gourmands en énergie',
        'Parce qu’un SoC n’a pas besoin de mémoire',
        'Pour que le téléphone chauffe moins quand on joue',
      ],
      answer: 1,
      tags: ['avantages-soc'],
      hints: ['Pense à la distance que les données doivent parcourir.'],
      explanation: 'Des composants à quelques millimètres, sans connecteurs, échangent plus vite et dépensent moins d’énergie ; ils partagent aussi la même mémoire. En revanche, on ne peut plus rien remplacer, et la chaleur est concentrée.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-definition', title: 'Définition',
      prompt: 'Qu’est-ce qu’un système sur puce (SoC) ?',
      options: [
        'Une carte mère très petite sur laquelle on branche les composants',
        'Un circuit intégré qui regroupe tous les composants d’un système informatique complet',
        'Un microcontrôleur qui exécute un seul programme',
        'Un processeur sans mémoire',
      ],
      answer: 1,
      tags: ['soc'],
      explanation: 'Un SoC regroupe **sur une seule puce** tous les composants d’un système complet : CPU, GPU, mémoires locales, interfaces, gestion d’énergie…',
    },
    {
      kind: 'qcm', id: 'eval-micro', title: 'Microcontrôleur',
      prompt: 'Lequel de ces appareils contient typiquement un microcontrôleur plutôt qu’un SoC ?',
      options: ['Une tablette', 'Un Raspberry Pi', 'Une télécommande', 'Un smartphone'],
      answer: 2,
      tags: ['microcontroleur'],
      explanation: 'La télécommande n’exécute qu’un seul programme simple : un microcontrôleur suffit. Les trois autres font tourner un système d’exploitation complet.',
    },
    {
      kind: 'qcm', id: 'eval-npu', title: 'Reconnaissance faciale',
      prompt: 'Quel bloc du SoC est spécialisé dans la reconnaissance de ton visage ?',
      options: ['Le GPU', 'Le NPU', 'Le modem', 'Le contrôleur mémoire'],
      answer: 1,
      tags: ['composants-soc'],
      explanation: 'Le **NPU** (accélérateur d’IA) fait les calculs d’intelligence artificielle : visage, voix, retouche photo.',
    },
    {
      kind: 'qcm', id: 'eval-bus', title: 'Le bus',
      prompt: 'Dans un SoC, quel élément joue le rôle du **bus** de l’architecture de von Neumann ?',
      options: ['La gestion d’énergie', 'Le cache', 'Le réseau sur puce (NoC)', 'Le GPU'],
      answer: 2,
      tags: ['von-neumann'],
      explanation: 'Le **réseau sur puce** relie tous les blocs entre eux, comme le bus reliait processeur, mémoire et entrées-sorties.',
    },
    {
      kind: 'qcm', id: 'eval-coeurs', title: 'Deux sortes de cœurs',
      prompt: 'Pourquoi un SoC de smartphone possède-t-il des cœurs « performants » et des cœurs « économes » ?',
      options: [
        'Pour que deux systèmes d’exploitation tournent en même temps',
        'Pour utiliser les petits cœurs sur les tâches légères et économiser la batterie',
        'Parce que les cœurs économes servent de mémoire',
        'Parce que les cœurs performants ne savent pas afficher d’images',
      ],
      answer: 1,
      tags: ['composants-soc', 'energie'],
      explanation: 'Les tâches légères tournent sur les cœurs économes ; les cœurs performants ne s’allument que pour les tâches lourdes. Résultat : la batterie dure plus longtemps.',
    },
    {
      kind: 'qcm', id: 'eval-ram', title: 'Ajouter de la RAM ?',
      prompt: 'Peut-on changer le GPU d’un smartphone ?',
      options: [
        'Oui, comme sur un ordinateur de bureau',
        'Oui, mais seulement chez le fabricant',
        'Non : il est intégré dans la même puce que le reste',
        'Non : un smartphone n’a pas de GPU',
      ],
      answer: 2,
      tags: ['avantages-soc'],
      explanation: 'Le GPU fait partie du SoC : impossible de le remplacer seul. C’est l’inconvénient « aucune évolution » de l’intégration.',
    },
    {
      kind: 'short', id: 'eval-moore', title: 'Loi de Moore',
      prompt: 'D’après la loi de Moore, le nombre de transistors d’une puce double environ tous les combien d’années ? (réponds par un nombre)',
      accept: ['2', 'deux', '2 ans'],
      tags: ['moore'],
      explanation: 'Le nombre de transistors double environ **tous les deux ans** (Gordon Moore, 1965, révisée en 1975).',
    },
    {
      kind: 'match', id: 'eval-blocs', title: 'Qui fait quoi ?',
      prompt: 'Relie chaque situation au bloc qui travaille le plus.',
      columns: ['Situation', 'Bloc'],
      pairs: [
        ['Tu envoies un message en 5G', 'Interfaces radio'],
        ['Tu joues à un jeu en 3D', 'GPU'],
        ['Tu prends une photo', 'Contrôleur vidéo (ISP)'],
        ['Ton téléphone éteint le GPU inutile', 'Gestion d’énergie'],
      ],
      tags: ['composants-soc'],
      explanation: 'Radio pour communiquer sans fil, GPU pour les images 3D, ISP pour traiter les photos, gestion d’énergie pour couper les blocs inutiles.',
    },
  ],

  history: 'Le premier circuit intégré est fabriqué en 1958 par Jack Kilby chez Texas Instruments. En 1971, l’Intel 4004, premier microprocesseur commercial, réunit environ 2 300 transistors sur une puce. L’architecture ARM, utilisée aujourd’hui par la plupart des smartphones, est née en 1985 chez Acorn Computers, à Cambridge.',
}
