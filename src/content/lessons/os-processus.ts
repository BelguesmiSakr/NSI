import type { Lesson } from '../../domain/types.ts'
import { py } from '../helpers.ts'

// Suit le chapitre 6 du lycée : « Gestion des processus et des ressources par le système ».
// Les données des exercices sont volontairement différentes de la fiche d'exercices du lycée.
const PS = '[{"pid": 1, "ppid": 0, "cmd": "systemd"}, {"pid": 640, "ppid": 1, "cmd": "gnome-shell"}, {"pid": 812, "ppid": 640, "cmd": "firefox"}, {"pid": 815, "ppid": 640, "cmd": "terminal"}, {"pid": 820, "ppid": 815, "cmd": "bash"}, {"pid": 830, "ppid": 812, "cmd": "firefox-onglet"}, {"pid": 901, "ppid": 820, "cmd": "python3 jeu.py"}, {"pid": 902, "ppid": 820, "cmd": "ps -aef"}]'

export const osProcessus: Lesson = {
  id: 'os-processus',

  objectives: [
    'Distinguer un programme d’un processus ; lire PID, PPID et l’arbre des processus.',
    'Utiliser `ps`, `top`, `kill` et `&` sous Linux.',
    'Connaître les trois états d’un processus et les transitions possibles.',
    'Dérouler un ordonnancement (FIFO, plus court d’abord, tourniquet, priorités) et calculer les temps de séjour, d’attente et de latence.',
    'Reconnaître un interblocage dans un graphe d’allocation et savoir l’éviter.',
  ],

  intro: [
    { t: 'p', text: '**Une seule console, cinq copains** qui veulent tous jouer. Sur ton ordinateur, c’est pareil : des dizaines de programmes veulent le processeur « en même temps ».' },
    { t: 'cards', cols: 2, items: [
      { icon: 'Users', title: 'Les copains → les processus', text: 'Tous veulent jouer en même temps.', tone: 'violet' },
      { icon: 'Gamepad2', title: 'La manette → le processeur', text: '1 cœur = 1 manette.', tone: 'signal' },
      { icon: 'UserCog', title: 'L’arbitre → l’ordonnanceur', text: 'Il décide qui prend la manette, et combien de temps.', tone: 'ok' },
      { icon: 'Lock', title: 'Le blocage → l’interblocage', text: 'L’un a la manette, l’autre le jeu : personne ne lâche rien.', tone: 'bad' },
    ] },
    { t: 'key', text: 'Le **système d’exploitation** (Linux, Windows, Android…) est l’arbitre : il partage le processeur et les ressources entre tous les programmes.' },
    { t: 'callout', tone: 'info', title: 'Au bac', text: 'Lire un `ps -aef`, compléter une frise d’ordonnancement, repérer un interblocage dans un graphe : ce chapitre tombe souvent à l’écrit.' },
  ],

  course: [
    { t: 'h', text: '1. Programme ou processus ?' },
    { t: 'versus',
      left: { title: 'Programme', subtitle: 'la recette écrite', icon: 'FileCode', tone: 'violet', items: [
        'Un **fichier**, immobile, sur le disque',
        'Exemple : le fichier de Firefox',
      ] },
      right: { title: 'Processus', subtitle: 'la recette en train de cuire', icon: 'CookingPot', tone: 'signal', items: [
        'Un programme **en cours d’exécution**',
        'Sa mémoire, ses fichiers ouverts, un **état**',
        '2 fenêtres de Firefox = **2 processus**',
      ] },
    },
    { t: 'p', text: 'Chaque processus est créé par un **parent** (appel système `fork`). Seul le premier, `systemd` (ou `init`), n’a pas de parent : les processus forment un **arbre généalogique**.' },
    { t: 'tree', root: { label: 'systemd', sub: 'PID 1', tone: 'ok', children: [
      { label: 'gnome-shell', sub: 'PID 640', children: [
        { label: 'firefox', sub: 'PID 812', children: [{ label: 'onglet', sub: 'PID 830' }] },
        { label: 'terminal', sub: 'PID 815', children: [
          { label: 'bash', sub: 'PID 820', tone: 'violet', children: [
            { label: 'python3 jeu.py', sub: 'PID 901', tone: 'warn' },
            { label: 'ps -aef', sub: 'PID 902', tone: 'warn' },
          ] },
        ] },
      ] },
    ] }, caption: 'Le parent est au-dessus de ses enfants. `python3 jeu.py` a pour PPID 820 : son parent est `bash`.' },
    { t: 'cards', cols: 3, items: [
      { letter: '#', title: 'PID', text: 'Son numéro unique.', tone: 'signal' },
      { icon: 'Users', title: 'PPID', text: 'Le PID de son **parent**.', tone: 'violet' },
      { icon: 'UserCog', title: 'UID', text: 'L’utilisateur qui l’a lancé.', tone: 'xp' },
    ] },
    { t: 'cards', cols: 2, items: [
      { icon: 'Terminal', title: '`ps -aef`', text: 'Liste **tous** les processus (UID, PID, PPID, CMD…).', tone: 'ok' },
      { icon: 'Terminal', title: '`top`', text: 'En temps réel, les plus gourmands en haut.', tone: 'ok' },
      { icon: 'Terminal', title: '`sleep 300 &`', text: 'Le `&` lance le processus **en arrière-plan**.', tone: 'ok' },
      { icon: 'Terminal', title: '`kill 92`', text: 'Arrête le processus de PID 92.', tone: 'bad' },
    ] },
    { t: 'flow', steps: [
      { icon: 'Search', title: 'Trouve la ligne', text: 'du processus', tone: 'signal' },
      { icon: 'Users', title: 'Lis son PPID', text: 'ex. 820', tone: 'violet' },
      { icon: 'ListOrdered', title: 'Cherche 820', text: 'dans la colonne PID', tone: 'violet' },
      { icon: 'Crown', title: 'C’est son parent !', text: 'ici bash', tone: 'ok' },
    ], caption: 'Lire un `ps -aef`. Pour trouver les **enfants**, fais l’inverse : cherche son PID dans la colonne PPID.' },

    { t: 'h', text: '2. Les trois états d’un processus' },
    { t: 'cards', cols: 3, items: [
      { icon: 'Hourglass', title: 'Prêt', text: 'Il n’attend que le processeur. **Tu fais la queue pour la manette.**', tone: 'xp' },
      { icon: 'Play', title: 'Élu', text: 'Il s’exécute. **Tu joues.**', tone: 'ok' },
      { icon: 'CirclePause', title: 'Bloqué', text: 'Il attend une ressource (clavier, disque, réseau). **Tu cherches ton chargeur.**', tone: 'bad' },
    ] },
    { t: 'visual', id: 'etats-processus', caption: 'Avance pas à pas : suis un processus de sa création à sa fin.' },
    { t: 'callout', tone: 'warn', title: 'Le piège n°1', text: '**Bloqué → Élu : JAMAIS.** Chargeur trouvé ? Tu retournes faire la queue (Prêt). Et **Prêt → Bloqué** est impossible : il faut s’exécuter pour demander une ressource.' },
    { t: 'key', text: '4 cœurs = au plus **4 processus élus** au même instant (un par cœur).' },

    { t: 'h', text: '3. L’ordonnancement' },
    { t: 'flow', steps: [
      { icon: 'ListOrdered', title: 'File des prêts', text: 'ils font la queue', tone: 'xp' },
      { icon: 'UserCog', title: 'Ordonnanceur', text: 'choisit l’élu', tone: 'ok' },
      { icon: 'Cpu', title: 'Processeur', text: 'exécute l’élu', tone: 'signal' },
      { icon: 'Repeat', title: 'Commutation de contexte', text: 'sauvegarde l’état de l’interrompu', tone: 'violet' },
    ] },
    { t: 'cards', cols: 2, items: [
      { icon: 'ListOrdered', title: 'FIFO', text: 'Premier arrivé, premier servi : la tête de file va jusqu’au bout.', tone: 'violet', badge: 'non préemptif' },
      { icon: 'Zap', title: 'Plus court d’abord (SJF)', text: 'Le plus court des prêts, jusqu’au bout.', tone: 'violet', badge: 'non préemptif' },
      { icon: 'RotateCw', title: 'Tourniquet', text: 'Chacun un **quantum** de temps, puis retour en fin de file.', tone: 'signal', badge: 'préemptif' },
      { icon: 'Crown', title: 'Priorités', text: 'Toujours le plus prioritaire d’abord.', tone: 'signal', badge: 'préemptif' },
    ] },
    { t: 'key', text: '**Préemptif** = l’ordonnanceur peut **interrompre** un processus avant sa fin (on t’arrache la manette).' },
    { t: 'h', text: 'Les trois temps : l’hôtel' },
    { t: 'visual', id: 'temps-hotel' },
    { t: 'cards', cols: 3, items: [
      { icon: 'Hotel', title: 'Séjour', text: '**fin − arrivée** : du check-in au check-out.', tone: 'violet' },
      { icon: 'Hourglass', title: 'Attente', text: '**séjour − durée** : les zones hachurées.', tone: 'warn' },
      { icon: 'Timer', title: 'Latence', text: '**1er passage − arrivée** : avant ta 1re bouchée.', tone: 'signal' },
    ] },
    { t: 'p', text: '**Exemple du cours** : P1 (durée 4, arrivée 0), P2 (durée 3, arrivée 1), P3 (durée 1, arrivée 2).' },
    { t: 'table', head: ['Algorithme', 'Fin P1 / P2 / P3', 'Séjour moyen', 'Attente moyenne'], rows: [
      ['FIFO', '4 / 7 / 8', '(4 + 6 + 6) / 3 ≈ 5,3', '(0 + 3 + 5) / 3 ≈ 2,7'],
      ['Tourniquet (quantum 1)', '8 / 7 / 4', '(8 + 6 + 2) / 3 ≈ 5,3', '(4 + 3 + 1) / 3 ≈ 2,7'],
    ] },
    { t: 'key', text: 'Même moyenne, mais avec le tourniquet le petit P3 finit à t = 4 au lieu de 8 : le système **paraît plus réactif**.' },
    { t: 'flow', steps: [
      { icon: 'LogIn', title: '1. Arrivées', text: 'en fin de file', tone: 'ok' },
      { icon: 'RotateCw', title: '2. Quantum fini ?', text: 'l’élu repasse en fin de file, après les nouveaux', tone: 'warn' },
      { icon: 'Play', title: '3. Élire', text: 'selon l’algorithme', tone: 'signal' },
      { icon: 'ScrollText', title: '4. Noter la file', text: 'à chaque instant', tone: 'violet' },
    ], caption: 'La méthode pour remplir une frise, à chaque instant t. Entraîne-toi avec le simulateur (Exemples visuels).' },

    { t: 'h', text: '4. L’interblocage' },
    { t: 'flow', steps: [
      { icon: 'Hand', title: 'Demander', tone: 'xp' },
      { icon: 'Play', title: 'Utiliser', tone: 'signal' },
      { icon: 'Unlock', title: 'Libérer', tone: 'ok' },
    ], caption: 'La vie d’une ressource. Ressource occupée ? Le processus qui la demande passe à l’état **bloqué**.' },
    { t: 'p', text: 'P1 tient le fichier R1 et veut l’imprimante R2 ; P2 tient R2 et veut R1. **Chacun attend l’autre, pour toujours** : deux voitures face à face dans une rue étroite, qui refusent de reculer.' },
    { t: 'visual', id: 'interblocage' },
    { t: 'key', text: 'Ressources en un seul exemplaire : **interblocage ⇔ cycle** dans le graphe d’allocation.' },
    { t: 'p', text: 'Les 4 conditions de Coffman, toutes nécessaires : **« Et Rien Ne Circule »**' },
    { t: 'cards', cols: 2, items: [
      { letter: 'E', title: 'Exclusion mutuelle', text: 'Une ressource = un seul processus à la fois.', tone: 'signal' },
      { letter: 'R', title: 'Rétention et attente', text: 'On garde une ressource en en demandant une autre.', tone: 'violet' },
      { letter: 'N', title: 'Non-préemption', text: 'On ne peut pas reprendre une ressource de force.', tone: 'xp' },
      { letter: 'C', title: 'Attente circulaire', text: 'A attend B, qui attend C, qui attend A.', tone: 'bad' },
    ] },
    { t: 'p', text: 'Pour l’éviter, il suffit de **casser une condition** :' },
    { t: 'cards', cols: 3, items: [
      { icon: 'ListOrdered', title: 'Toujours le même ordre', text: 'R1 puis R2 pour tout le monde : plus d’attente circulaire.', tone: 'ok' },
      { icon: 'Layers', title: 'Tout demander d’un coup', text: 'Plus de rétention et attente.', tone: 'ok' },
      { icon: 'Skull', title: 'En dernier recours', text: 'Arrêter un des processus.', tone: 'bad' },
    ] },
  ],

  definitions: [
    { term: 'Processus', def: 'Programme en cours d’exécution, avec sa zone mémoire, ses ressources et un état.' },
    { term: 'PID / PPID', def: 'Numéro unique d’un processus / numéro de son processus parent.' },
    { term: 'Ordonnanceur', def: 'Partie du système d’exploitation qui choisit quel processus prêt est élu à chaque instant.' },
    { term: 'Quantum', def: 'Durée maximale pendant laquelle un processus s’exécute avant d’être suspendu (tourniquet).' },
    { term: 'Commutation de contexte', def: 'Sauvegarde de l’état du processus interrompu et restauration de celui du processus élu.' },
    { term: 'Ordonnancement préemptif', def: 'L’ordonnanceur peut interrompre un processus avant sa fin pour en élire un autre.' },
    { term: 'Temps de séjour', def: 'Instant de fin − instant d’arrivée.' },
    { term: 'Temps d’attente', def: 'Temps de séjour − durée d’exécution.' },
    { term: 'Temps de latence', def: 'Instant du premier passage sur le processeur − instant d’arrivée.' },
    { term: 'Interblocage (deadlock)', def: 'Situation où des processus s’attendent mutuellement et restent bloqués indéfiniment.' },
    { term: 'Graphe d’allocation', def: 'Graphe orienté : R → P si P a obtenu R, P → R si P demande R. Un cycle (ressources uniques) signale un interblocage.' },
  ],

  retenir: [
    'Programme = la recette (fichier) ; processus = la recette en train d’être cuisinée. Les processus forment un **arbre** (PID, PPID).',
    '`ps -aef` liste, `top` surveille, `kill PID` arrête, `&` lance en arrière-plan.',
    '3 états : **Prêt**, **Élu**, **Bloqué**. **Bloqué → Élu : jamais !** On repasse toujours par Prêt.',
    'FIFO et SJF : non préemptifs. Tourniquet et priorités : préemptifs. Les prêts attendent dans une **file**.',
    '**Séjour** = fin − arrivée ; **attente** = séjour − durée ; **latence** = 1er passage − arrivée.',
    'Interblocage ⇔ **cycle** dans le graphe d’allocation. 4 conditions de Coffman : « **Et Rien Ne Circule** ». Pour l’éviter : demander les ressources dans le même ordre.',
  ],

  visuals: [
    { t: 'h', text: 'Le simulateur d’ordonnancement' },
    { t: 'p', text: 'Choisis un algorithme et avance seconde par seconde : la frise se remplit, la file évolue. Recopie les processus de ta fiche d’exercices pour **vérifier tes frises**, mais calcule d’abord sur papier avant de cliquer sur « Révéler les temps » !' },
    { t: 'visual', id: 'ordonnancement', caption: 'Compare FIFO et tourniquet sur l’exemple du cours : même moyenne, mais qui termine en premier ?' },
    { t: 'h', text: 'Le chapitre en un coup d’œil' },
    { t: 'cards', cols: 2, items: [
      { icon: 'CookingPot', title: 'Processus', text: 'Un programme qui tourne. PID, PPID : un arbre. `ps`, `top`, `kill`, `&`.', tone: 'signal' },
      { icon: 'Hourglass', title: 'États', text: 'Prêt ⇄ Élu → Bloqué → Prêt. Jamais Bloqué → Élu.', tone: 'ok' },
      { icon: 'RotateCw', title: 'Ordonnancement', text: 'FIFO, SJF (non préemptifs) ; tourniquet, priorités (préemptifs). Séjour, attente, latence.', tone: 'warn' },
      { icon: 'Lock', title: 'Interblocage', text: 'Cycle dans le graphe d’allocation. « Et Rien Ne Circule ». Même ordre pour tous.', tone: 'violet' },
    ] },
  ],

  guided: [
    {
      kind: 'qcm', id: 'programme-processus', title: 'Programme ou processus ?',
      prompt: 'Tu ouvres deux fenêtres de ton navigateur. Combien y a-t-il de programmes et de processus (au minimum) ?',
      options: ['1 programme, 1 processus', '1 programme, 2 processus', '2 programmes, 2 processus', '2 programmes, 1 processus'],
      answer: 1,
      tags: ['processus'],
      hints: ['Le programme est le fichier sur le disque : y en a-t-il deux copies ?'],
      explanation: 'Un seul **programme** (le fichier du navigateur), mais deux **processus** : deux exécutions vivantes, chacune avec sa mémoire. Même recette, deux plats en train de cuire.',
    },
    {
      kind: 'match', id: 'commandes', title: 'Les commandes Linux',
      prompt: 'Relie chaque commande à ce qu’elle fait.',
      columns: ['Commande', 'Effet'],
      pairs: [
        ['`ps -aef`', 'Lister tous les processus (UID, PID, PPID…)'],
        ['`top`', 'Voir en temps réel les processus les plus gourmands'],
        ['`kill 92`', 'Arrêter le processus de PID 92'],
        ['`sleep 300 &`', 'Lancer en arrière-plan un processus qui attend 300 s'],
      ],
      tags: ['commandes'],
      hints: ['Le `&` à la fin d’une commande la lance en arrière-plan : le terminal reste disponible.'],
      explanation: '`ps` = « process status », `top` = le haut du classement des gourmands, `kill` = tuer (arrêter), `&` = arrière-plan.',
    },
    {
      kind: 'short', id: 'lire-ps', title: 'Lire un ps -aef',
      prompt: 'Voici un extrait de `ps -aef`. Quel est le **PID du parent** du processus `python3 jeu.py` ?',
      code: `UID    PID  PPID  CMD
root     1     0  systemd
eleve  640     1  gnome-shell
eleve  815   640  terminal
eleve  820   815  bash
eleve  901   820  python3 jeu.py
eleve  902   820  ps -aef`,
      accept: ['820'],
      placeholder: 'un numéro',
      tags: ['processus'],
      hints: ['Le PID du parent, c’est la colonne PPID de la ligne de `python3 jeu.py`.'],
      explanation: 'La ligne `python3 jeu.py` a pour PPID **820** : son parent est `bash`. Remarque : `ps -aef` a le même parent, il a donc été tapé dans le même terminal.',
    },
    {
      kind: 'match', id: 'etats-console', title: 'Les états, version console',
      prompt: 'Relie chaque état à la situation correspondante.',
      columns: ['État', 'Situation'],
      pairs: [
        ['Prêt', 'Tu fais la queue pour avoir la manette'],
        ['Élu', 'Tu as la manette et tu joues'],
        ['Bloqué', 'Tu es parti chercher ton chargeur, tu ne peux pas jouer'],
      ],
      tags: ['etats'],
      hints: ['« Bloqué » : même si on lui donnait le processeur, il ne pourrait rien faire.'],
      explanation: 'Prêt = il ne manque que le processeur. Élu = il s’exécute. Bloqué = il attend une ressource (clavier, disque, réseau…) ; lui donner le processeur ne servirait à rien.',
    },
    {
      kind: 'sort', id: 'transitions', title: 'Transitions possibles ou impossibles ?',
      prompt: 'Range chaque transition dans la bonne boîte.',
      boxes: ['Possible', 'Impossible'],
      items: [
        { text: 'Prêt → Élu', box: 0 },
        { text: 'Élu → Prêt', box: 0 },
        { text: 'Élu → Bloqué', box: 0 },
        { text: 'Bloqué → Prêt', box: 0 },
        { text: 'Bloqué → Élu', box: 1 },
        { text: 'Prêt → Bloqué', box: 1 },
      ],
      tags: ['etats'],
      hints: ['Pour demander une ressource, il faut être en train de s’exécuter.', 'Quand la ressource arrive, on refait la queue.'],
      explanation: 'Bloqué → Élu est impossible : quand la ressource est disponible, le processus repasse par **Prêt** et attend son tour. Prêt → Bloqué est impossible : un processus prêt ne s’exécute pas, il ne peut donc rien demander.',
    },
    {
      kind: 'order', id: 'lecture-disque', title: 'Un processus lit un fichier',
      prompt: 'Remets dans l’ordre ce qui arrive à un processus qui lit un fichier sur le disque.',
      items: [
        'Le processus est élu et s’exécute',
        'Il demande à lire un fichier sur le disque',
        'Il passe à l’état bloqué',
        'Le disque a fini : il passe à l’état prêt',
        'L’ordonnanceur l’élit de nouveau',
      ],
      tags: ['etats'],
      hints: ['N’oublie pas le passage par l’état prêt avant d’être réélu.'],
      explanation: 'Élu → (demande) → Bloqué → (ressource disponible) → Prêt → (ordonnanceur) → Élu. Le passage par Prêt est obligatoire.',
    },
    {
      kind: 'code', id: 'sejour-attente', title: 'Calculer séjour et attente',
      prompt: 'Écris `sejour_attente(arrivee, duree, fin)` qui renvoie le **tuple** `(sejour, attente)` d’un processus.\n\nRappel : séjour = fin − arrivée ; attente = séjour − durée.',
      starter: py`
def sejour_attente(arrivee, duree, fin):
    """Renvoie le tuple (temps de séjour, temps d'attente)."""
    pass
`,
      solution: py`
def sejour_attente(arrivee, duree, fin):
    """Renvoie le tuple (temps de séjour, temps d'attente)."""
    sejour = fin - arrivee
    attente = sejour - duree
    return (sejour, attente)
`,
      tests: [
        { label: 'P3 du cours en FIFO (arrivée 2, durée 1, fin 8)', expr: 'sejour_attente(2, 1, 8)', expected: '(6, 5)' },
        { label: 'P1 du cours en FIFO (arrivée 0, durée 4, fin 4)', expr: 'sejour_attente(0, 4, 4)', expected: '(4, 0)' },
        { label: 'P3 en tourniquet (arrivée 2, durée 1, fin 4)', expr: 'sejour_attente(2, 1, 4)', expected: '(2, 1)' },
      ],
      tags: ['temps', 'python'],
      hints: ['Calcule d’abord `sejour`, puis utilise-le pour `attente`.', 'Un tuple se renvoie avec `return (a, b)`.'],
      explanation: 'Le séjour mesure tout le temps passé dans le système ; l’attente retire la durée pendant laquelle le processus s’exécutait vraiment. Un processus jamais interrompu et servi dès son arrivée a une attente nulle.',
    },
    {
      kind: 'short', id: 'fifo-vs-sjf', title: 'FIFO contre plus court d’abord',
      prompt: 'P1 (durée 2, arrivée 0), P2 (durée 4, arrivée 1), P3 (durée 1, arrivée 2).\n\nAvec **FIFO**, P3 termine à t = 7, donc son temps d’attente est (7 − 2) − 1 = 4.\n\nAvec **plus court d’abord** (non préemptif), quel est le temps d’attente de P3 ?',
      accept: ['0'],
      placeholder: 'un nombre',
      tags: ['ordonnancement', 'temps'],
      hints: ['À t = 2, P1 se termine. Qui est prêt à ce moment-là, et lequel est le plus court ?', 'P3 s’exécute de t = 2 à t = 3.'],
      explanation: 'À t = 2, P2 (durée 4) et P3 (durée 1) sont prêts : SJF élit P3, qui s’exécute de 2 à 3. Séjour = 3 − 2 = 1, attente = 1 − 1 = **0**. Les processus courts y gagnent beaucoup.',
    },
  ],

  playground: {
    starter: py`
# Simulateur FIFO : (nom, durée, arrivée), rangés par ordre d'arrivée
processus = [("P1", 4, 0), ("P2", 3, 1), ("P3", 1, 2)]

t = 0
frise = ""
for nom, duree, arrivee in processus:
    while t < arrivee:            # personne n'est prêt : processeur inactif
        frise = frise + "-"
        t = t + 1
    frise = frise + nom[-1] * duree
    t = t + duree
    sejour = t - arrivee
    print(nom, ": fin =", t, " séjour =", sejour, " attente =", sejour - duree)

print("Frise :", frise)
`,
    ideas: [
      'Lance le programme et compare avec le tableau du cours (fins 4 / 7 / 8).',
      'Mets P3 en premier dans la liste (en changeant son arrivée à 0) : l’attente moyenne baisse-t-elle ?',
      'Ajoute un processus P4 qui arrive à t = 12 : que montre la frise avant lui ?',
      'Défi : calcule et affiche le temps d’attente moyen.',
    ],
  },

  challenges: [
    {
      kind: 'code', id: 'enfants', title: 'Trouver les enfants',
      prompt: 'La table des processus est une liste de dictionnaires, par exemple :\n\n`{"pid": 820, "ppid": 815, "cmd": "bash"}`\n\nÉcris `enfants(ps, pid)` qui renvoie la liste des PID des processus dont le parent est `pid`, dans l’ordre de la table.',
      starter: py`
def enfants(ps, pid):
    """Renvoie la liste des PID des enfants du processus pid."""
    resultat = []
    # à compléter
    return resultat
`,
      solution: py`
def enfants(ps, pid):
    """Renvoie la liste des PID des enfants du processus pid."""
    resultat = []
    for p in ps:
        if p["ppid"] == pid:
            resultat.append(p["pid"])
    return resultat
`,
      tests: [
        { label: 'enfants de bash (820)', setup: `ps = ${PS}`, expr: 'enfants(ps, 820)', expected: '[901, 902]' },
        { label: 'enfants de gnome-shell (640)', setup: `ps = ${PS}`, expr: 'enfants(ps, 640)', expected: '[812, 815]' },
        { label: 'un processus sans enfant (901)', setup: `ps = ${PS}`, expr: 'enfants(ps, 901)', expected: '[]' },
      ],
      tags: ['processus', 'python'],
      hints: ['Un enfant de `pid` est une ligne dont la colonne `"ppid"` vaut `pid`.', 'Parcours `ps` et ajoute `p["pid"]` quand la condition est vraie.'],
      explanation: 'C’est la méthode du cours appliquée en Python : pour trouver les enfants, on cherche le PID dans la colonne **PPID**. On réutilise ici le parcours d’une table (liste de dictionnaires) vu dans la station « Tuples, dictionnaires et tables ».',
    },
    {
      kind: 'code', id: 'fifo', title: 'Le processeur ne voyage pas dans le temps', debug: true,
      prompt: '`fifo(processus)` reçoit une liste de tuples `(nom, duree, arrivee)` rangés par ordre d’arrivée et renvoie un dictionnaire `{nom: instant de fin}` pour l’ordonnancement **premier arrivé, premier servi**.\n\nCe code marche sur l’exemple du cours, mais il est faux quand le processeur reste **inactif** : il fait démarrer un processus **avant son arrivée**. Corrige-le.',
      starter: py`
def fifo(processus):
    """Renvoie {nom: instant de fin} pour l'ordonnancement FIFO."""
    t = 0
    fins = {}
    for nom, duree, arrivee in processus:
        t = t + duree
        fins[nom] = t
    return fins
`,
      solution: py`
def fifo(processus):
    """Renvoie {nom: instant de fin} pour l'ordonnancement FIFO."""
    t = 0
    fins = {}
    for nom, duree, arrivee in processus:
        if t < arrivee:
            t = arrivee
        t = t + duree
        fins[nom] = t
    return fins
`,
      tests: [
        { label: 'exemple du cours', expr: 'fifo([("P1", 4, 0), ("P2", 3, 1), ("P3", 1, 2)])', expected: '{"P1": 4, "P2": 7, "P3": 8}' },
        { label: 'processeur inactif entre A et B', expr: 'fifo([("A", 2, 0), ("B", 1, 5)])', expected: '{"A": 2, "B": 6}' },
        { label: 'premier processus en retard', expr: 'fifo([("X", 3, 4)])', expected: '{"X": 7}' },
      ],
      tags: ['ordonnancement', 'python'],
      hints: ['Si le processeur est libre à l’instant `t` mais que le processus n’arrive qu’à `arrivee > t`, que vaut l’instant de début ?', 'Avant d’ajouter la durée, avance `t` jusqu’à `arrivee` si besoin.'],
      explanation: 'Un processus ne peut pas commencer avant d’être arrivé : le début vaut `max(t, arrivee)`. Entre les deux, le processeur est inactif (le « - » de la frise de l’atelier).',
    },
    {
      kind: 'code', id: 'ancetres', title: 'Remonter l’arbre généalogique',
      prompt: 'Écris `ancetres(ps, pid)` qui renvoie la liste des PID des ancêtres de `pid` : son parent, puis le parent de son parent, etc., jusqu’au premier processus. On s’arrête quand le parent n’est plus dans la table (le PPID 0 de `systemd`).\n\nLe dictionnaire `parents` (`{pid: ppid}`) est déjà construit pour toi.',
      starter: py`
def ancetres(ps, pid):
    """Renvoie la liste des ancêtres de pid, du parent jusqu'à la racine."""
    parents = {}
    for p in ps:
        parents[p["pid"]] = p["ppid"]
    resultat = []
    # à compléter
    return resultat
`,
      solution: py`
def ancetres(ps, pid):
    """Renvoie la liste des ancêtres de pid, du parent jusqu'à la racine."""
    parents = {}
    for p in ps:
        parents[p["pid"]] = p["ppid"]
    resultat = []
    courant = parents[pid]
    while courant in parents:
        resultat.append(courant)
        courant = parents[courant]
    return resultat
`,
      tests: [
        { label: 'ancêtres de python3 jeu.py (901)', setup: `ps = ${PS}`, expr: 'ancetres(ps, 901)', expected: '[820, 815, 640, 1]' },
        { label: 'ancêtres de l’onglet firefox (830)', setup: `ps = ${PS}`, expr: 'ancetres(ps, 830)', expected: '[812, 640, 1]' },
        { label: 'systemd (1) n’a pas d’ancêtre', setup: `ps = ${PS}`, expr: 'ancetres(ps, 1)', expected: '[]' },
      ],
      tags: ['processus', 'python'],
      hints: ['Pars de `courant = parents[pid]`.', 'Tant que `courant` est un PID de la table (`courant in parents`), ajoute-le puis remonte : `courant = parents[courant]`.'],
      explanation: 'On remonte l’arbre de parent en parent avec une boucle `while`. Elle s’arrête forcément : chaque processus a été créé par un parent plus ancien, jusqu’à `systemd`, dont le PPID 0 n’est pas dans la table.',
    },
    {
      kind: 'match', id: 'coffman', title: 'Et Rien Ne Circule',
      prompt: 'Relie chaque condition de Coffman à la situation de la vie courante qui l’illustre.',
      columns: ['Condition', 'Situation'],
      pairs: [
        ['Exclusion mutuelle', 'Une manette ne peut être tenue que par un seul joueur'],
        ['Rétention et attente', 'Je garde ma part de pizza en attendant le soda'],
        ['Non-préemption', 'Personne ne peut m’arracher la manette des mains'],
        ['Attente circulaire', 'A attend B, qui attend C, qui attend A'],
      ],
      tags: ['interblocage'],
      hints: ['« Rétention » : on retient (garde) quelque chose.'],
      explanation: '**E**xclusion mutuelle, **R**étention et attente, **N**on-préemption, attente **C**irculaire : « Et Rien Ne Circule ». Il faut les quatre pour un interblocage ; en casser une suffit à l’éviter.',
    },
    {
      kind: 'qcm', id: 'cycle-graphe', title: 'Interblocage ou pas ?',
      prompt: 'Chaque ressource existe en un seul exemplaire.\n\n- P1 a obtenu R1 et demande R2 ;\n- P2 a obtenu R2 et demande R3 ;\n- P3 a obtenu R3 et demande R1.\n\nY a-t-il interblocage ?',
      options: [
        'Non, car il y a trois processus',
        'Oui : R1 → P1 → R2 → P2 → R3 → P3 → R1 forme un cycle',
        'Non, car chaque processus a déjà une ressource',
        'Oui, mais seulement entre P1 et P2',
      ],
      answer: 1,
      tags: ['interblocage'],
      hints: ['Dessine le graphe d’allocation et suis les flèches à partir de R1.'],
      explanation: 'En suivant les flèches, on revient au point de départ : le graphe contient un **cycle** qui passe par les trois processus. Avec des ressources uniques, cycle ⇔ interblocage.',
    },
    {
      kind: 'short', id: 'tourniquet-q2', title: 'Tourniquet, quantum 2',
      prompt: 'Tourniquet avec un **quantum de 2**. P1 (durée 3, arrivée 0), P2 (durée 2, arrivée 1).\n\nÀ quel instant **P1** se termine-t-il ?',
      accept: ['5', 't=5', 't = 5'],
      placeholder: 'un instant',
      tags: ['ordonnancement'],
      hints: ['P1 s’exécute de 0 à 2 (un quantum). P2 est arrivé entre-temps : il passe devant.', 'P2 s’exécute de 2 à 4 et se termine. Il reste 1 unité à P1.'],
      explanation: 'P1 : 0 → 2 (quantum écoulé, retour en fin de file derrière P2). P2 : 2 → 4 (terminé). P1 : 4 → **5**. Vérifie-le dans le simulateur avec `P1 3 0` et `P2 2 1`.',
    },
  ],

  assessment: [
    {
      kind: 'qcm', id: 'eval-processus', title: 'Définition',
      prompt: 'Qu’est-ce qu’un processus ?',
      options: ['Un fichier exécutable stocké sur le disque', 'Un programme en cours d’exécution', 'Un cœur du processeur', 'Une ligne de commande Linux'],
      answer: 1,
      tags: ['processus'],
      explanation: 'Un processus est un programme **en cours d’exécution**, avec sa mémoire et son état. Le fichier sur le disque, c’est le programme.',
    },
    {
      kind: 'short', id: 'eval-kill', title: 'Arrêter un processus',
      prompt: 'Quelle commande tape-t-on pour arrêter le processus de PID 1036 ?',
      accept: ['kill 1036'],
      placeholder: 'commande',
      tags: ['commandes'],
      explanation: '`kill 1036` arrête le processus de PID 1036.',
    },
    {
      kind: 'qcm', id: 'eval-bloque', title: 'Clavier',
      prompt: 'Un traitement de texte attend que l’utilisateur tape une touche. Dans quel état est-il ?',
      options: ['Prêt', 'Élu', 'Bloqué', 'Terminé'],
      answer: 2,
      tags: ['etats'],
      explanation: 'Il attend une ressource (une touche du clavier) : il est **bloqué**. Lui donner le processeur ne servirait à rien.',
    },
    {
      kind: 'qcm', id: 'eval-transition', title: 'Fin de l’attente',
      prompt: 'Un processus bloqué obtient enfin la ressource qu’il attendait. Il passe à l’état :',
      options: ['Élu', 'Prêt', 'Terminé', 'Il reste bloqué'],
      answer: 1,
      tags: ['etats'],
      explanation: 'Bloqué → **Prêt**, jamais directement Élu : il doit attendre que l’ordonnanceur le choisisse.',
    },
    {
      kind: 'short', id: 'eval-coeurs', title: 'Quatre cœurs',
      prompt: 'Sur un processeur à 4 cœurs, combien de processus au maximum peuvent être **élus** au même instant ?',
      accept: ['4', 'quatre'],
      tags: ['etats'],
      explanation: 'Un processus élu par cœur : **4** au maximum.',
    },
    {
      kind: 'qcm', id: 'eval-preemptif', title: 'Préemptif',
      prompt: 'Pourquoi le tourniquet est-il un ordonnancement **préemptif** ?',
      options: [
        'Parce qu’il exécute d’abord le processus le plus court',
        'Parce qu’il interrompt un processus à la fin de son quantum, même s’il n’a pas fini',
        'Parce qu’il n’utilise pas de file',
        'Parce que les processus ne sont jamais interrompus',
      ],
      answer: 1,
      tags: ['ordonnancement'],
      explanation: 'L’ordonnanceur **interrompt** le processus en cours à la fin du quantum pour en élire un autre : c’est la préemption.',
    },
    {
      kind: 'short', id: 'eval-sejour', title: 'Temps de séjour',
      prompt: 'Un processus arrive à t = 3, s’exécute pendant 4 unités de temps et se termine à t = 12. Quel est son **temps d’attente** ?',
      accept: ['5'],
      placeholder: 'un nombre',
      tags: ['temps'],
      explanation: 'Séjour = 12 − 3 = 9 ; attente = 9 − 4 = **5**.',
    },
    {
      kind: 'qcm', id: 'eval-eviter', title: 'Éviter l’interblocage',
      prompt: 'P1 demande R1 puis R2 ; P2 demande R2 puis R1. Quelle règle empêche à coup sûr l’interblocage ?',
      options: [
        'Donner plus de priorité à P1',
        'Imposer à tous de demander R1 avant R2',
        'Utiliser un tourniquet avec un petit quantum',
        'Lancer P1 et P2 en même temps',
      ],
      answer: 1,
      tags: ['interblocage'],
      explanation: 'Si tout le monde demande les ressources **dans le même ordre**, aucune attente circulaire n’est possible : une des quatre conditions de Coffman est cassée.',
    },
  ],

  history: 'En 1965, Edsger Dijkstra propose à ses étudiants un exercice d’accès concurrent à des ressources que Tony Hoare rebaptisera « le dîner des philosophes » (c’est l’exercice 9 de ta fiche). En 1971, Edward Coffman et ses collègues formalisent les quatre conditions nécessaires à un interblocage. Dès 1961, le système à temps partagé CTSS du MIT découpait le temps du processeur en tranches pour donner à chaque utilisateur l’impression d’avoir l’ordinateur pour lui seul.',
}
