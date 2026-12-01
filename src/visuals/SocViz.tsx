// Interactive smartphone SoC: click a block to learn its role, or play a scenario to see
// which blocks wake up (the others are switched off by power management).
import { useState } from 'react'

type Group = 'calculer' | 'memoriser' | 'communiquer' | 'organiser'

interface SocBlock {
  id: string
  name: string
  short: string
  group: Group
  role: string
}

const SOC_BLOCKS: SocBlock[] = [
  { id: 'cpu', name: 'Processeur (CPU)', short: 'CPU', group: 'calculer', role: 'Le chef d’orchestre : exécute les instructions des programmes. Plusieurs cœurs : des « costauds » pour les tâches lourdes, des « économes » pour le reste.' },
  { id: 'gpu', name: 'Accélérateur graphique (GPU)', short: 'GPU', group: 'calculer', role: 'Le peintre : calcule les images (interface, jeux 3D) avec des milliers de petits calculs simples en parallèle.' },
  { id: 'npu', name: 'Accélérateur d’IA (NPU)', short: 'NPU', group: 'calculer', role: 'Le cerveau artificiel : reconnaissance du visage, de la voix, retouche photo automatique.' },
  { id: 'cache', name: 'Mémoires locales (caches, SRAM)', short: 'Cache', group: 'memoriser', role: 'Le bloc-notes posé sur le bureau : petites mémoires très rapides, au plus près des cœurs.' },
  { id: 'memctl', name: 'Contrôleur mémoire', short: 'Ctrl RAM', group: 'memoriser', role: 'Le passeur : fait le lien entre la puce et la mémoire vive (RAM), qui est à l’extérieur.' },
  { id: 'video', name: 'Contrôleurs vidéo (affichage, ISP, codec)', short: 'Vidéo', group: 'calculer', role: 'Le monteur vidéo : affiche sur l’écran, traite les photos (ISP), décode les vidéos (codec).' },
  { id: 'radio', name: 'Interfaces radio', short: 'Radio', group: 'communiquer', role: 'Le facteur sans fil : modem 4G/5G, Wi-Fi, Bluetooth, GPS.' },
  { id: 'filaire', name: 'Interfaces filaires', short: 'USB…', group: 'communiquer', role: 'Les câbles : port USB, mémoire de stockage, capteurs.' },
  { id: 'energie', name: 'Gestion d’énergie', short: 'Énergie', group: 'organiser', role: 'Le gardien de la batterie : règle l’alimentation de chaque bloc et éteint ceux qui ne servent pas.' },
  { id: 'noc', name: 'Réseau sur puce (NoC)', short: 'NoC', group: 'organiser', role: 'Le réseau routier de la puce : relie tous les blocs entre eux (comme le bus de von Neumann).' },
]

const GROUPS: Record<Group, { label: string; cls: string }> = {
  calculer: { label: 'Calculer', cls: 'border-signal bg-signal/15' },
  memoriser: { label: 'Mémoriser', cls: 'border-violet bg-violet/15' },
  communiquer: { label: 'Communiquer', cls: 'border-xp bg-xp/15' },
  organiser: { label: 'Relier / alimenter', cls: 'border-ok bg-ok/15' },
}

const SCENARIOS: { id: string; label: string; on: string[]; idle?: string[]; story: string }[] = [
  {
    id: 'video',
    label: 'Regarder une vidéo en 4G',
    on: ['radio', 'video', 'noc', 'energie', 'memctl'],
    idle: ['cpu'],
    story: 'Le modem reçoit les données, le décodeur vidéo les transforme en images, le contrôleur d’affichage les envoie à l’écran. Le CPU se repose ; GPU et NPU sont éteints.',
  },
  {
    id: 'jeu',
    label: 'Jouer à un jeu 3D',
    on: ['cpu', 'gpu', 'cache', 'memctl', 'video', 'noc', 'energie', 'filaire'],
    story: 'Le CPU fait tourner la logique du jeu, le GPU calcule chaque image, les caches et la RAM tournent à fond. Ça chauffe : la puce peut ralentir pour se protéger !',
  },
  {
    id: 'visage',
    label: 'Déverrouiller avec le visage',
    on: ['video', 'npu', 'cpu', 'cache', 'noc', 'energie', 'filaire'],
    story: 'Le capteur photo envoie l’image (ISP), le NPU reconnaît ton visage, le CPU valide et déverrouille. Le modem et le GPU n’ont rien à faire.',
  },
  {
    id: 'veille',
    label: 'Téléphone en veille dans la poche',
    on: ['radio', 'energie', 'cpu'],
    story: 'Presque tout est éteint. Un cœur économe du CPU et le modem restent à l’écoute des messages. C’est pour ça que la batterie tient la journée.',
  },
]

export function SocViz() {
  const [selected, setSelected] = useState<string>('cpu')
  const [scenario, setScenario] = useState<string | null>(null)
  const sc = SCENARIOS.find((s) => s.id === scenario)
  const block = SOC_BLOCKS.find((b) => b.id === selected)!

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Scénarios">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={scenario === s.id}
            className={`btn-ghost py-1.5 ${scenario === s.id ? 'border-signal text-signal' : ''}`}
            onClick={() => setScenario(scenario === s.id ? null : s.id)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="relative rounded-2xl border-2 border-line bg-navy-950 p-3 sm:p-4">
        <p className="mb-2 text-xs uppercase tracking-wider text-muted">Une seule puce (≈ 1 cm²)</p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Blocs du système sur puce">
          {SOC_BLOCKS.map((b) => {
            const idle = !!sc?.idle?.includes(b.id)
            const off = sc ? !sc.on.includes(b.id) && !idle : false
            return (
              <li key={b.id}>
                <button
                  type="button"
                  aria-pressed={selected === b.id}
                  onClick={() => setSelected(b.id)}
                  className={`flex h-16 w-full flex-col items-center justify-center rounded-lg border-2 px-1 text-center text-sm font-semibold transition-all ${GROUPS[b.group].cls} ${
                    off ? 'opacity-25 grayscale' : idle ? 'opacity-60' : ''
                  } ${selected === b.id ? 'ring-2 ring-fg' : ''}`}
                >
                  {b.short}
                  {sc && <span className="text-[10px] font-normal text-muted">{off ? 'éteint' : idle ? 'au repos' : 'actif'}</span>}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-center text-xs text-muted">Hors de la puce : RAM · stockage · écran · batterie · antennes · capteurs</p>
      </div>

      <ul className="flex flex-wrap gap-3 text-xs text-muted" aria-label="Légende">
        {Object.values(GROUPS).map((g) => (
          <li key={g.label} className="flex items-center gap-1.5">
            <span className={`inline-block size-3 rounded border ${g.cls}`} aria-hidden="true" />
            {g.label}
          </li>
        ))}
      </ul>

      <div className="space-y-2" aria-live="polite">
        <p className="rounded-lg bg-navy-800 px-3 py-2 text-sm">
          <strong>{block.name}</strong> ({GROUPS[block.group].label.toLowerCase()}) : {block.role}
        </p>
        {sc && <p className="rounded-lg border border-signal/40 px-3 py-2 text-sm">{sc.story}</p>}
      </div>
    </div>
  )
}
