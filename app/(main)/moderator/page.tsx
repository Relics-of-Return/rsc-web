import type { Metadata } from 'next'

import { AbuseReports } from '@/components/admin/AbuseReports'
import { CommandLog } from '@/components/admin/CommandLog'
import { CommandTable, MODERATOR_COMMANDS } from '@/components/admin/Information'
import { OnlinePlayers } from '@/components/admin/OnlinePlayers'
import { StaffOnly } from '@/components/admin/StaffOnly'
import { StaffTabs } from '@/components/admin/StaffTabs'
import { TradeLog } from '@/components/admin/TradeLog'
import { Container } from '@/components/ui/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'

export const metadata: Metadata = {
  title: 'Moderator',
  description: 'Player moderator tools.',
  robots: { index: false, follow: false },
}

/** What each tool does and its limits, as rsc-server's command.js enforces them. */
const TOOLS = [
  {
    name: 'Warn',
    lengths: 'Once',
    effect: 'Opens a box on the player’s screen with your reason, which is required.',
    protects: 'Anyone ranked above you',
  },
  {
    name: 'Mute',
    lengths: '1 hour, 24 hours or until unmuted. ::mute takes any number of minutes, up to 7 days.',
    effect: 'Stops public chat, clan chat, private messages and yells.',
    protects: 'Anyone ranked above you',
  },
  {
    name: 'Black Hole',
    lengths:
      '15 minutes, 1 hour or until released. ::blackhole takes any number of minutes, with no upper limit.',
    effect:
      'Traps the player in the Black Hole. Every Disk of Returning they own is removed, bank included, and not given back. Release puts them in Lumbridge.',
    protects: 'All staff',
  },
  {
    name: 'Kick',
    lengths: 'Once',
    effect:
      'Logs the player out. They can log straight back in, and read your reason when they do.',
    protects: 'Anyone ranked above you',
  },
  {
    name: 'Watch',
    lengths: 'Until you press Unwatch, or the player logs out',
    effect:
      'Takes you to the player unseen and follows them. You can only look: no walking, trading or public chat. Unwatch takes you back to where you were.',
    protects: 'Anyone ranked above you',
  },
  {
    name: 'Chat Log',
    lengths: 'The last 5 minutes',
    effect: 'Public chat the player said or heard. Private messages are never shown.',
    protects: 'Anyone ranked above you',
  },
  {
    name: 'History',
    lengths: 'Everything on record',
    effect:
      'Past warnings, mutes, kicks, Black Hole sentences and bans with their reasons, and the reports about the player. Works on players who are offline.',
    protects: '—',
  },
  {
    name: 'Invisible',
    lengths: 'Until you turn it off or log out',
    effect:
      "Only staff see you in game, monsters leave you be, and you are left off the website's world map.",
    protects: '—',
  },
]

const NOTES = [
  'Type ::mod in game to open the moderator panel. Players has the list and the buttons for each player; Mod Tools has Invisible and a link to the reports.',
  'In the list, M marks a muted player and BH one in the Black Hole. Select them to see the time left.',
  'Type a reason in the panel before you press a button: the player sees it, and it goes in their history. In a typed command, a reason needs a length before it: ::mute bob 60 spamming, or ::mute bob perm spamming.',
  '::sc <message> talks to the staff on every world. A new report is announced there too, unless it is about you.',
  'A player has to be online, on the same world as you, for everything but History.',
  'In a typed command, write the name in full with its underscores. Capitals don’t matter.',
  'The in-game report form has a moderator option that mutes the player for 48 hours as it files the report.',
  'Everything here but staff chat and History is recorded, refused attempts included. All staff can read what moderators did in the Activity tab.',
  'Click a player’s name in any tab for their history: account, connections, devices, warnings, punishments, reports and trades.',
  'A connection code stands for one internet connection. The same code on two accounts means the same connection, but a household shares one. Nobody can read an address from it. Codes and devices are for spotting second accounts: never share one, in game or on Discord.',
  'A device is one browser or launcher. The same one on two accounts is a stronger sign than the same connection, but family can share a computer, and clearing the browser’s data makes a new one.',
  'The Trades tab has every trade between players and every stake lost in a duel, with the time, place, items and values. One-sided only means the shop values are far apart: it can be a gift.',
  'Moderators can’t ban, change ranks, spawn items or teleport, except with Watch. An administrator can.',
]

export default function ModeratorPage() {
  return (
    <StaffOnly>
      <Container className="py-16">
        <SectionTitle eyebrow="Staff" title="Player Moderator" align="left" />

        <div className="mt-10">
          <StaffTabs
            label="Moderator tools"
            tabs={[
              { id: 'reports', label: 'Abuse Reports', panel: <AbuseReports /> },
              { id: 'players', label: 'Players Online', panel: <OnlinePlayers /> },
              { id: 'trades', label: 'Trades', panel: <TradeLog /> },
              { id: 'activity', label: 'Activity', panel: <CommandLog moderators /> },
              { id: 'tools', label: 'Your Tools', panel: <Tools /> },
              {
                id: 'commands',
                label: 'Commands',
                panel: (
                  <CommandTable
                    title="Moderator commands"
                    note="Typed into the chat box in game."
                    commands={MODERATOR_COMMANDS}
                  />
                ),
              },
            ]}
          />
        </div>
      </Container>
    </StaffOnly>
  )
}

function Tools() {
  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60">
      <header className="border-b border-stone-700 px-5 py-4">
        <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">Your Tools</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-text-secondary">
          {NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead>
            <tr className="border-b border-stone-700 text-xs uppercase tracking-wide text-text-secondary">
              <th scope="col" className="px-5 py-2 font-medium">
                Tool
              </th>
              <th scope="col" className="px-5 py-2 font-medium">
                What it does
              </th>
              <th scope="col" className="px-5 py-2 font-medium">
                How long
              </th>
              <th scope="col" className="px-5 py-2 font-medium">
                Can&apos;t be used on
              </th>
            </tr>
          </thead>
          <tbody className="text-text-secondary">
            {TOOLS.map((tool) => (
              <tr key={tool.name} className="border-b border-stone-700/60 align-top last:border-0">
                <th scope="row" className="whitespace-nowrap px-5 py-3 font-medium text-gold-400">
                  {tool.name}
                </th>
                <td className="px-5 py-3">{tool.effect}</td>
                <td className="px-5 py-3">{tool.lengths}</td>
                <td className="px-5 py-3">{tool.protects}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
