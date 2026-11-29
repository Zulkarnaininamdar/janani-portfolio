import {
  HeartPulse, HeartHandshake, Wind, Leaf, Music, CalendarHeart, Stethoscope,
  Megaphone, Sparkles, Users, Baby, Smile, Sun, Flower2, PersonStanding
} from 'lucide-react'

// Icon names used in content.json → lucide icons.
const ICONS = {
  'heart-pulse': HeartPulse,
  'heart-handshake': HeartHandshake,
  wind: Wind,
  leaf: Leaf,
  music: Music,
  'calendar-heart': CalendarHeart,
  stethoscope: Stethoscope,
  megaphone: Megaphone,
  sparkles: Sparkles,
  users: Users,
  baby: Baby,
  smile: Smile,
  sun: Sun,
  flower: Flower2,
  person: PersonStanding
}

export default function Icon({ name, size = 22, strokeWidth = 1.5, ...rest }) {
  const C = ICONS[name] || Sparkles
  return <C size={size} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />
}
