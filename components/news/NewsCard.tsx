import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/lib/utils'
import { formatNewsDate } from '@/lib/utils'
import { newsCategoryStyle } from '@/data/news'
import { CategoryBadge } from './CategoryBadge'
import type { NewsSummaryArticle } from '@/lib/types'

interface NewsCardProps {
  article: NewsSummaryArticle
}

export function NewsCard({ article }: NewsCardProps) {
  const style = newsCategoryStyle(article.category)

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-lg border border-stone-700 bg-stone-800/60 p-5 pl-6 transition-all duration-200 sm:p-6',
        'hover:border-gold-500/50 hover:bg-stone-800'
      )}
    >
      <span className={cn('absolute left-0 top-0 bottom-0 w-1', style.accentColor)} />

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-6">
        <Link
          href={`/news/${article.id}`}
          tabIndex={-1}
          aria-hidden="true"
          className="relative aspect-video w-full shrink-0 overflow-hidden rounded-sm bg-[#14110d] shadow-md ring-1 ring-stone-700/80 transition-colors group-hover:ring-gold-500/40 sm:w-44 md:w-48"
        >
          <Image
            src={style.image}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 768px) 192px, (min-width: 640px) 176px, 100vw"
            className="object-cover [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 text-xs">
            <CategoryBadge category={article.category} />
            <time className="text-text-muted" dateTime={new Date(article.date * 1000).toISOString()}>
              {formatNewsDate(article.date)}
            </time>
          </div>

          <h2 className="mt-2.5 font-adventure text-2xl text-gold-400 uppercase tracking-wide">
            <Link
              href={`/news/${article.id}`}
              className="transition-colors group-hover:text-gold-500"
            >
              {article.title}
            </Link>
          </h2>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-text-secondary">
            {article.summary}
          </p>

          <Link
            href={`/news/${article.id}`}
            className="mt-3.5 inline-block text-sm font-medium text-gold-400 transition-colors group-hover:text-gold-500"
          >
            Read more &rarr;
          </Link>
        </div>
      </div>
    </article>
  )
}
