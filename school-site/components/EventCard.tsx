import Image from "next/image";
import {
  Trophy, Leaf, Star, Drama, Medal, FlaskConical, Flower, CalendarDays,
  type LucideIcon,
} from "lucide-react";
import type { EventIconKey } from "@/lib/event-icons"; 

const icons: Record<EventIconKey, LucideIcon> = {
  trophy: Trophy,
  leaf: Leaf,
  star: Star,
  masks: Drama,
  sports: Medal,
  flask: FlaskConical,
  lotus: Flower,
};

type Props = {
  image: string;
  alt: string;
  title: string;
  icon: string | null;
  date: string | null;
  isTe: boolean;
};

export default function EventCard({ image, alt, title, icon, date, isTe }: Props) {
  const Icon = (icon && icons[icon as EventIconKey]) || CalendarDays;

  return (
    <article className="overflow-hidden rounded-2xl border border-primary/10 bg-surface shadow-sm">
      <div className="relative aspect-[4/3]">
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center gap-3 px-5 py-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-alt text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className={`font-bold text-primary ${isTe ? "leading-[1.4]" : "leading-snug"}`}>
            {title}
          </h2>
          {date && <p className="text-sm text-text-muted">{date}</p>}
        </div>
      </div>
    </article>
  );
}