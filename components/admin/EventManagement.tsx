"use client";

import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import {
  EVENT_KINDS,
  changeEvent,
  getAdminEvents,
  saveEvent,
  worldsLabel,
  type RealmEvent,
  type RealmEventDraft,
} from "@/data/realm-events";

const field =
  "w-full rounded border border-stone-700 bg-stone-900 px-3 py-2 text-sm text-text-primary focus:border-gold-500 focus:outline-none";
const label = "block text-xs uppercase tracking-wide text-text-muted";

type State = "scheduled" | "live" | "ended";

const STATE_STYLE: Record<State, string> = {
  scheduled: "border-rune-blue/50 bg-rune-blue/10 text-rune-blue",
  live: "border-moss/50 bg-moss/10 text-moss",
  ended: "border-stone-600 bg-stone-800 text-text-secondary",
};

function stateOf(event: RealmEvent, now = Date.now() / 1000): State {
  if (event.endsAt <= now) return "ended";
  return event.startsAt <= now ? "live" : "scheduled";
}

// unix seconds <-> the datetime-local input's local time
function toLocalInput(seconds: number): string {
  const date = new Date(seconds * 1000);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function fromLocalInput(value: string): number {
  return Math.floor(new Date(value).getTime() / 1000);
}

function blankEvent(): RealmEventDraft {
  const now = Math.floor(Date.now() / 1000);
  const startsAt = now - (now % 3600) + 3600;

  return {
    title: "",
    description: "",
    kind: "community",
    effect: "",
    worlds: [],
    where: "",
    host: "",
    linkHref: "",
    linkLabel: "",
    danger: false,
    startsAt,
    endsAt: startsAt + 2 * 3600,
  };
}

function EventEditor({
  event,
  admin,
  onClose,
}: {
  event: RealmEvent | null;
  admin: boolean;
  onClose: (saved: boolean) => void;
}) {
  // an edit also sends id and createdBy back; the data server ignores them
  const [draft, setDraft] = useState<RealmEventDraft>(
    () => event ?? blankEvent(),
  );
  const [worlds, setWorlds] = useState(draft.worlds.join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof RealmEventDraft>(
    key: K,
    value: RealmEventDraft[K],
  ) => setDraft((d) => ({ ...d, [key]: value }));

  const save = async () => {
    setSaving(true);
    setError(null);

    try {
      await saveEvent(
        {
          ...draft,
          worlds: worlds
            .split(/[\s,]+/)
            .filter(Boolean)
            .map(Number)
            .filter(Number.isInteger),
        },
        event?.id,
      );
      onClose(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "The event could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 border-b border-stone-700 bg-stone-900/40 px-5 py-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
        <label>
          <span className={label}>Title</span>
          <input
            className={field}
            maxLength={60}
            value={draft.title}
            onChange={(e) => set("title", e.target.value)}
          />
        </label>
        <label>
          <span className={label}>Kind</span>
          <select
            className={field}
            value={draft.kind}
            onChange={(e) =>
              set("kind", e.target.value as RealmEventDraft["kind"])
            }
          >
            {EVENT_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className={label}>Description</span>
        <textarea
          className={`${field} min-h-20`}
          maxLength={300}
          value={draft.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label>
          <span className={label}>Starts (your time)</span>
          <input
            type="datetime-local"
            className={field}
            value={toLocalInput(draft.startsAt)}
            onChange={(e) => set("startsAt", fromLocalInput(e.target.value))}
          />
        </label>
        <label>
          <span className={label}>Ends (your time)</span>
          <input
            type="datetime-local"
            className={field}
            value={toLocalInput(draft.endsAt)}
            onChange={(e) => set("endsAt", fromLocalInput(e.target.value))}
          />
        </label>
        <label>
          <span className={label}>Worlds (blank for every world)</span>
          <input
            className={field}
            placeholder="1, 2"
            value={worlds}
            onChange={(e) => setWorlds(e.target.value)}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className={label}>Where (blank shows the worlds)</span>
          <input
            className={field}
            maxLength={60}
            placeholder="Deep Wilderness · level 40+"
            value={draft.where}
            onChange={(e) => set("where", e.target.value)}
          />
        </label>
        <label>
          <span className={label}>Host</span>
          <input
            className={field}
            maxLength={40}
            placeholder="Mod Falador"
            value={draft.host}
            onChange={(e) => set("host", e.target.value)}
          />
        </label>
        <label>
          <span className={label}>Link (/page or https://)</span>
          <input
            className={field}
            maxLength={200}
            placeholder="/hiscores"
            value={draft.linkHref}
            onChange={(e) => set("linkHref", e.target.value)}
          />
        </label>
        <label>
          <span className={label}>Link label</span>
          <input
            className={field}
            maxLength={40}
            placeholder="Watch the hiscores"
            value={draft.linkLabel}
            onChange={(e) => set("linkLabel", e.target.value)}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-6 text-sm text-text-secondary">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={draft.danger}
            onChange={(e) => set("danger", e.target.checked)}
          />
          Dangerous area (shown in red)
        </label>
        <label
          className={`flex items-center gap-2 ${admin ? "" : "opacity-50"}`}
        >
          <input
            type="checkbox"
            disabled={!admin}
            checked={draft.effect === "doublexp"}
            onChange={(e) => set("effect", e.target.checked ? "doublexp" : "")}
          />
          Double XP in game on these worlds {!admin && "(administrators only)"}
        </label>
      </div>

      {error && (
        <p className="rounded border border-rune-red/40 bg-rune-red/10 px-3 py-2 text-sm text-parchment">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onClose(false)}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="button" size="sm" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save event"}
        </Button>
      </div>
    </div>
  );
}

export function EventManagement({ admin }: { admin: boolean }) {
  const [events, setEvents] = useState<RealmEvent[]>([]);
  const [editing, setEditing] = useState<{ event: RealmEvent | null } | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      setEvents((await getAdminEvents()).events ?? []);
      setError(null);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "The events could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const act = async (action: "end" | "delete", event: RealmEvent) => {
    const question =
      action === "end"
        ? `End "${event.title}" now?`
        : `Delete "${event.title}"?`;
    if (!window.confirm(question)) return;

    try {
      await changeEvent(action, event.id);
      await load();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "The event could not be changed.",
      );
    }
  };

  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60">
      <header className="flex flex-col gap-4 border-b border-stone-700 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">
            Events
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Events show on the landing page&apos;s Realm Events.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => setEditing({ event: null })}
          disabled={editing !== null}
        >
          New event
        </Button>
      </header>

      {error && (
        <p className="border-b border-stone-700 bg-rune-red/10 px-5 py-3 text-sm text-parchment">
          {error}
        </p>
      )}

      {editing && (
        <EventEditor
          key={editing.event?.id ?? "new"}
          event={editing.event}
          admin={admin}
          onClose={(saved) => {
            setEditing(null);
            if (saved) load();
          }}
        />
      )}

      {loading ? (
        <p className="px-5 py-10 text-center text-sm text-text-secondary">
          Loading events…
        </p>
      ) : events.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-text-secondary">
          No events yet.
        </p>
      ) : (
        <ul className="divide-y divide-stone-800">
          {events.map((event) => {
            const state = stateOf(event);
            const locked = !!event.effect && !admin;

            return (
              <li
                key={event.id}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] uppercase tracking-wide ${STATE_STYLE[state]}`}
                    >
                      {state}
                    </span>
                    {event.effect === "doublexp" && (
                      <span className="rounded border border-gold-500/50 bg-gold-500/10 px-2 py-0.5 text-[10px] uppercase tracking-wide text-gold-400">
                        Double XP
                      </span>
                    )}
                    <span className="text-gold-400">{event.title}</span>
                  </div>
                  <p className="mt-1 text-xs text-text-muted">
                    {EVENT_KINDS.find((k) => k.value === event.kind)?.label} ·{" "}
                    {worldsLabel(event.worlds)} ·{" "}
                    {new Date(event.startsAt * 1000).toLocaleString()} –{" "}
                    {new Date(event.endsAt * 1000).toLocaleString()}
                    {event.createdBy && ` · by ${event.createdBy}`}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  {state !== "ended" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditing({ event })}
                      disabled={editing !== null || locked}
                    >
                      Edit
                    </Button>
                  )}
                  {state !== "ended" && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => act("end", event)}
                      disabled={editing !== null || locked}
                    >
                      End now
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => act("delete", event)}
                    disabled={editing !== null || locked}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
