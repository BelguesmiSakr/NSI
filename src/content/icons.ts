// Icon names usable in lesson content (cards, versus, flow…). Kept free of React so the
// content verifier can import it in Node; the components live in components/icons.tsx.
export const ICON_NAMES = [
  'Activity', 'Ban', 'BatteryCharging', 'BedSingle', 'Bot', 'Brain', 'Building', 'Camera', 'Car', 'CirclePause',
  'CircleSlash', 'Clapperboard', 'Coins', 'CookingPot', 'Cpu', 'Crown', 'Factory', 'FileCode', 'Flame', 'Gamepad2',
  'Gauge', 'Hand', 'HardDrive', 'Hotel', 'Hourglass', 'House', 'Layers', 'Leaf', 'Lightbulb', 'Link', 'ListOrdered',
  'ListTree', 'Lock', 'LogIn', 'LogOut', 'MemoryStick', 'Microchip', 'MonitorPlay', 'Network', 'Pizza', 'Play',
  'Puzzle', 'Radio', 'Repeat', 'Rocket', 'RotateCw', 'ScanFace', 'ScrollText', 'Search', 'Shuffle', 'Skull', 'Smartphone',
  'Terminal', 'Thermometer', 'Timer', 'TrafficCone', 'Tv', 'Unlock', 'Usb', 'UserCog', 'Users', 'Video',
  'WashingMachine', 'Waypoints', 'Wifi', 'Workflow', 'Wrench', 'Zap',
  'ArrowLeftRight', 'BookOpen', 'Box', 'Braces', 'Calculator', 'Eye', 'Globe', 'Package', 'Printer', 'ShoppingCart', 'Ticket', 'Undo2', 'Utensils',
] as const

export type IconName = (typeof ICON_NAMES)[number]

export function isIconName(s: string): s is IconName {
  return (ICON_NAMES as readonly string[]).includes(s)
}
