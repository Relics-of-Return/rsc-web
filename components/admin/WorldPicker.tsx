import { cn } from '@/lib/utils'

interface WorldPickerProps {
  worlds: { id: number; name?: string }[]
  world: number
  onPick: (world: number) => void
}

export function WorldPicker({ worlds, world, onPick }: WorldPickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-md border border-stone-700 bg-stone-900 p-1">
      {worlds.map((entry) => (
        <button
          key={entry.id}
          type="button"
          aria-pressed={world === entry.id}
          onClick={() => onPick(entry.id)}
          className={cn(
            'rounded px-3 py-1.5 text-xs uppercase tracking-wide transition-colors',
            world === entry.id
              ? 'bg-gold-500 text-stone-950'
              : 'text-text-secondary hover:text-gold-400',
          )}
        >
          {entry.name ?? `World ${entry.id}`}
        </button>
      ))}
    </div>
  )
}
