import { Crown, Feather, Globe, ScrollText, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const NEWS_CATEGORIES: Record<number, string> = {
  0: 'Website',
  1: 'Game Updates',
  2: 'Technical',
  3: 'Community',
  4: 'Dev Blog',
}

export function newsCategoryLabel(category: number): string {
  return NEWS_CATEGORIES[category] ?? 'News'
}

export interface NewsCategoryStyle {
  label: string
  Icon: LucideIcon
  image: string
  textColor: string
  borderColor: string
  bgColor: string
  accentColor: string
}

export const NEWS_CATEGORY_STYLES: Record<number, NewsCategoryStyle> = {
  0: {
    label: 'Website',
    Icon: Globe,
    image: '/home/news-website.png',
    textColor: 'text-rune-blue',
    borderColor: 'border-rune-blue/40',
    bgColor: 'bg-rune-blue/10',
    accentColor: 'bg-rune-blue',
  },
  1: {
    label: 'Game Updates',
    Icon: ScrollText,
    image: '/home/update.png',
    textColor: 'text-moss',
    borderColor: 'border-moss/40',
    bgColor: 'bg-moss/10',
    accentColor: 'bg-moss',
  },
  2: {
    label: 'Technical',
    Icon: Wrench,
    image: '/home/news-technical.png',
    textColor: 'text-ember',
    borderColor: 'border-ember/40',
    bgColor: 'bg-ember/10',
    accentColor: 'bg-ember',
  },
  3: {
    label: 'Community',
    Icon: Crown,
    image: '/home/news-community.png',
    textColor: 'text-gold-400',
    borderColor: 'border-gold-500/40',
    bgColor: 'bg-gold-500/10',
    accentColor: 'bg-gold-500',
  },
  4: {
    label: 'Dev Blog',
    Icon: Feather,
    image: '/home/news-dev-blog.png',
    textColor: 'text-purple-300',
    borderColor: 'border-purple-400/40',
    bgColor: 'bg-purple-500/10',
    accentColor: 'bg-purple-400',
  },
}

export function newsCategoryStyle(category: number): NewsCategoryStyle {
  return (
    NEWS_CATEGORY_STYLES[category] ?? {
      label: 'News',
      Icon: ScrollText,
      image: '/home/update.png',
      textColor: 'text-gold-400',
      borderColor: 'border-gold-500/40',
      bgColor: 'bg-gold-500/10',
      accentColor: 'bg-gold-500',
    }
  )
}
