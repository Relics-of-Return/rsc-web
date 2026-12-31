type Command = [usage: string, description: string]

export const MODERATOR_COMMANDS: Command[] = [
  ['::staff | ::mod', 'open the staff panel listing everyone on this world; ::mod is always the moderator one'],
  ['::sc <message>', 'talk to the staff on every world'],
  ['::warn <player> <reason>', 'an official warning in a box on their screen. Not someone above you'],
  [
    '::mute <player> [minutes | perm] [reason]',
    'mute a player; without minutes until unmuted, at most 7 days. Not someone above you',
  ],
  ['::unmute <player>', 'lift a mute'],
  ['::kick <player> [reason]', 'log a player out; they read the reason at their next login. Not someone above you'],
  ['::watch <player>', 'go to a player unseen and follow them, only looking. Not someone above you'],
  ['::unwatch', 'stop watching and go back to where you were'],
  ['::chatlog <player>', 'public chat a player said or heard in the last 5 minutes. Not someone above you'],
  ['::history <player>', 'past sanctions and reports of a player, online or not'],
  [
    '::blackhole <player> [minutes | perm] [reason]',
    'send a player to the Black Hole and take its disks; without minutes until released. Staff only by an administrator',
  ],
  ['::release <player>', 'bring a player out of the Black Hole to Lumbridge'],
  ['::invisible', 'toggle: only staff see you, and monsters leave you be'],
  [
    '::eviltree [1-3] | sapling [1-3] | stage <1-6> | swipe | kill | goto | remove',
    'plant the evil tree (or its sapling) at a spot, set its stage, make it lunge, strike it, go to it, remove it',
  ],
  ['::afktime [minutes | reset]', "show or set your own Idler's Yard time"],
  ['::well [fill | end | reset]', 'show the Well of Goodwill, fill it, end its boost or empty it'],
  [
    '::clock [hh:mm | speed <0-3600>]',
    'set the world clock; no argument resets it (only on worlds with the clock command on)',
  ],
]

const ADMINISTRATOR_COMMANDS: Command[] = [
  ['::rank <player> <0-3>', 'set a rank: 0 Player, 1 Player moderator, 2 Forum moderator, 3 Administrator'],
  [
    '::ban <player> [days | perm] [reason]',
    'ban an account on this world, online or not; without days for good. Not an administrator',
  ],
  ['::unban <player>', 'lift a ban'],
  ['::accountmode <player> <0|1>', 'change an account mode'],
  ['::doublexp <hours> [all] | off', 'start or stop double experience'],
  ['::resetskill <player> <skill>', 'reset one skill of a player online'],
  ['::resetallskills <player>', 'reset every skill of a player online'],
  ['::resetaccount <player>', 'reset an account to a brand new character, online or not'],
  ['::removecard <player> <card id> [count]', 'take TCG cards from a player online'],
  ['::goto <player>', 'teleport to a player'],
  ['::summon <player>', 'bring a player to you'],
  ['::teleport <x> <y> | <region>', 'teleport to coordinates or a region'],
  ['::coords', 'your position and facing'],
  ['::item <id> [amount]', 'add an item to your inventory'],
  ['::give <player> <id> [amount]', "add an item to a player's inventory"],
  ['::bank', 'open your bank where you stand'],
  ['::clearinventory', 'empty your inventory'],
  ['::droprandom <count>', 'drop random items at your feet'],
  ['::shop <name>', 'open a shop'],
  ['::master', 'level 99 in every skill'],
  ['::addexp <skill> <xp>', 'give yourself experience'],
  ['::setqp <0-255>', 'set your quest points'],
  ['::setquest <quest | id> <stage>', 'set a quest stage'],
  ['::runenergy <0-100>', 'set your run energy'],
  ['::unlockmusic', 'unlock every music track'],
  ['::unlockemotes [player | lock]', 'unlock every emote for you or a player, or lock them again'],
  ['::tcgcredits <amount>', 'give yourself TCG credits'],
  ['::diarytask <task id | all>', 'complete diary tasks'],
  ['::diaryreset', 'reset your diaries'],
  ['::tutorial <step> | off', 'set or clear your tutorial step'],
  ['::deathanim <0-3>', 'choose your death animation'],
  ['::npc <id>', 'spawn an NPC beside you (does not respawn)'],
  ['::npcchase <npc id>', 'make a nearby NPC attack you'],
  ['::npccoords <x> <y>', 'count the NPCs on a tile'],
  ['::guardian [mining | woodcutting | fishing | prayer | any]', 'summon a random-event guardian'],
  ['::growpatches [cycles]', 'grow your farming patches 1-100 cycles'],
  ['::diseasepatches', 'disease your growing patches'],
  ['::work [tool] [skill]', 'show a work animation; no tool stops it'],
  ['::dmg <amount>', 'damage yourself'],
  ['::say <message>', 'say something overhead'],
  ['::ask', 'test the options menu'],
  ['::sound <name>', 'play a sound'],
  ['::bubble <item id>', 'show an item bubble'],
  ['::face <x> <y>', 'face a direction'],
  ['::step <x> <y>', 'test walking one step'],
  ['::appearance', 'open the appearance window'],
  ['::clearentities', 'reload what is around you'],
  ['::chaseobj <object id>', 'walk to a scenery object'],
  ['::gotoentity <npcs | players | gameObjects> <id>', 'teleport to an entity by its index'],
  ['::setcache <key> <json>', 'set a value in your saved cache'],
]

export function Information() {
  return (
    <div className="space-y-6">
      <CommandTable
        title="Moderator commands"
        note="Player moderators, forum moderators and administrators. Everything here is recorded in the Command Log."
        commands={MODERATOR_COMMANDS}
      />
      <CommandTable
        title="Administrator commands"
        note="Administrators only, on top of the moderator commands. Every player command (::help) works for staff too."
        commands={ADMINISTRATOR_COMMANDS}
      />
    </div>
  )
}

export function CommandTable({ title, note, commands }: { title: string; note: string; commands: Command[] }) {
  return (
    <section className="rounded-lg border border-stone-700 bg-stone-800/60">
      <header className="border-b border-stone-700 px-5 py-4">
        <h2 className="font-adventure text-lg uppercase tracking-wide text-gold-400">{title}</h2>
        <p className="mt-1 text-xs text-text-secondary">{note}</p>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-700 text-xs uppercase tracking-wide text-text-secondary">
              <th scope="col" className="px-5 py-2 font-medium">
                Command
              </th>
              <th scope="col" className="px-5 py-2 font-medium">
                What it does
              </th>
            </tr>
          </thead>
          <tbody>
            {commands.map(([usage, description]) => (
              <tr key={usage} className="border-b border-stone-700/60 last:border-0">
                <td className="px-5 py-2 align-top font-mono text-xs text-gold-400 sm:whitespace-nowrap">{usage}</td>
                <td className="px-5 py-2 text-text-secondary">{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
