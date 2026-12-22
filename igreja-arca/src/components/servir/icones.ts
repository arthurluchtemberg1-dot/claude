import { Baby, BookOpen, CalendarCheck, Camera, Coffee, DoorOpen, Flower2, HandHeart, HeartHandshake, House, MicVocal, Music, Sparkles, UsersRound, type LucideIcon } from "lucide-react";

const ICONES: Record<string, LucideIcon> = {
  "door-open": DoorOpen,
  music: Music,
  "mic-vocal": MicVocal,
  camera: Camera,
  baby: Baby,
  "heart-handshake": HeartHandshake,
  "calendar-check": CalendarCheck,
  "hand-heart": HandHeart,
  house: House,
  "book-open": BookOpen,
  coffee: Coffee,
  "flower-2": Flower2,
  sparkles: Sparkles,
  users: UsersRound,
  "users-round": UsersRound,
};

/** Ícone gravado no banco (kebab-case do Lucide); desconhecido vira o aperto de mãos. */
export function iconeDoMinisterio(nome: string): LucideIcon {
  return ICONES[nome] ?? HeartHandshake;
}
