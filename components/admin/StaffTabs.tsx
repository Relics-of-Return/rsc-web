'use client'

import { useState, type ReactNode } from 'react'

export interface StaffTab {
  id: string
  label: string
  panel: ReactNode
}

/** A staff page's tabs. Only the open one is mounted, so only it polls. */
export function StaffTabs({ label, tabs }: { label: string; tabs: StaffTab[] }) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  return (
    <>
      <div className="overflow-x-auto border-b border-stone-700" role="tablist" aria-label={label}>
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={tab === active}
              aria-controls={`staff-panel-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={tabClass(tab === active)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        key={active.id}
        id={`staff-panel-${active.id}`}
        role="tabpanel"
        aria-label={active.label}
        className="mt-6"
      >
        {active.panel}
      </div>
    </>
  )
}

export function tabClass(selected: boolean): string {
  return selected
    ? 'border-b-2 border-gold-500 px-4 py-3 text-sm font-medium uppercase tracking-wide text-gold-400'
    : 'border-b-2 border-transparent px-4 py-3 text-sm font-medium uppercase tracking-wide text-text-secondary transition-colors hover:border-stone-500 hover:text-gold-400'
}
