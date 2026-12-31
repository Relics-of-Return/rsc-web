import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { DISCORD_URL, SERVER_LIST_URL, SITE_NAME } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Privacy',
  description: `What ${SITE_NAME} stores about players, why, and for how long: connection codes, device IDs, trades and the rest.`,
}

/** Change it with the text: it tells players whether they have read this version. */
const LAST_UPDATED = 'December 24, 2026'

const linkClass = 'text-gold-400 transition-colors hover:text-gold-500'

interface PrivacyRecord {
  name: string
  what: ReactNode
  why: ReactNode
  kept: ReactNode
}

const RECORDS: PrivacyRecord[] = [
  {
    name: 'Your account',
    what: 'Your player name, account type and password, and when you created the account and last logged in. The password is stored scrambled (hashed), so nobody can read it, staff included.',
    why: 'To let you log in, and to keep everyone else out of your account.',
    kept: 'As long as the account exists.',
  },
  {
    name: 'Your connection code',
    what: 'When you log in, our server turns your IP address into a short code, such as MQRP-F2N6, and stores only the code. The same connection always gives the same code. Staff can’t read your address from it. We keep it from when you created the account and from your latest login, with each trade, duel stake, vote and poll answer, and for a few minutes when a password is wrong.',
    why: 'To see when one person uses several accounts to cheat or to get around a ban, to stop people guessing passwords or making accounts in bulk, and to keep votes and polls fair.',
    kept: 'Each login replaces the code of the one before. Codes on trades and votes are erased after 90 days, and on poll answers 90 days after the poll closes.',
  },
  {
    name: 'Your device ID',
    what: 'A random number the game makes the first time you play in a browser or a launcher, and sends each time you log in. We note when it was first and last used. It says nothing about your computer: we don’t read your MAC address, serial numbers or files.',
    why: 'A whole household can share one connection, and it can change from one day to the next. The device ID shows when two accounts are played from the same browser or launcher. It helps staff recognise someone who comes back after a ban or passes items between their own accounts, without blaming everyone in the same household.',
    kept: 'The 20 used most recently by each account. Clearing the game’s data in your browser makes a new one.',
  },
  {
    name: 'Your character',
    what: 'Your levels, items, bank, quests, friends and ignore lists, clan, Tradepost offers and other progress.',
    why: 'To give you your character back each time you log in.',
    kept: 'As long as the account exists.',
  },
  {
    name: 'Your last five minutes in game',
    what: 'What you said, heard and did, and where you were. This includes private messages.',
    why: 'So that an abuse report shows what really happened, instead of one player’s word against another’s. Moderators can also read the public chat in it when they check on a player. They can’t read the private messages, unless a report includes them.',
    kept: 'Five minutes, then it is gone, unless someone files a report.',
  },
  {
    name: 'Abuse reports',
    what: 'Who reported whom and for what, a screenshot of the reporter’s game, the last five minutes of both players, and the names of players nearby or on the same connection. All of the reporter’s private messages from those minutes are included. For the reported player, only those between the two of them are.',
    why: 'To let staff decide on evidence, and to see when a player is reported again and again.',
    kept: 'Screenshots for 30 days. The rest has no end date.',
  },
  {
    name: 'Trades and duel stakes',
    what: 'Every finished trade and every stake lost in a duel: both players, their connection codes, the items, the place and the time.',
    why: 'To look into scams, stolen accounts and duplicated items, and to find people passing items between their own accounts.',
    kept: 'No end date, because these problems often come to light much later.',
  },
  {
    name: 'What staff decide',
    what: 'Warnings, mutes, kicks and bans, with the reason and the staff member’s name.',
    why: 'To treat the next case fairly, and to check that staff use their powers properly.',
    kept: 'No end date.',
  },
  {
    name: 'Votes and polls',
    what: (
      <>
        When you vote for us on{' '}
        <a href={SERVER_LIST_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
          RSC Server List
        </a>
        , that site sends us your player name, your IP address and the time. We turn the address
        into a code. In our own polls, we keep your answers.
      </>
    ),
    why: 'To give you the reward for your vote, and to count each player once.',
    kept: 'No end date.',
  },
  {
    name: 'Discord, only if you link it',
    what: 'Your Discord ID and display name, and whether you are in our server with the Beta Tester role. We can’t see your Discord password, email address or messages.',
    why: 'To let beta testers into the beta world.',
    kept: (
      <>
        Until you unlink it on your{' '}
        <Link href="/account" className={linkClass}>
          account page
        </Link>
        .
      </>
    ),
  },
  {
    name: 'Server logs',
    what: 'New accounts, logins, password changes and votes, and error messages from the game with your screen size and layout. Our servers see your IP address while you are connected, or they could not send you the game. Our own logs leave it out. Only the logs at the edge of our network keep it.',
    why: 'To find and fix faults, and to look into attacks on the servers.',
    kept: 'About two weeks.',
  },
]

export default function PrivacyPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-500">
            Your data
          </p>
          <h1 className="mt-2 font-adventure text-3xl uppercase tracking-wide text-gold-500 sm:text-4xl">
            Privacy
          </h1>
          <p className="mt-4 text-text-secondary">
            What {SITE_NAME} stores about you, why we need it, and how long we keep it. We store it
            to run the game and keep it fair. We don’t sell it, and we don’t show ads.
          </p>
          <p className="mt-2 text-sm text-text-secondary">Last updated {LAST_UPDATED}</p>
        </div>

        <p className="mt-10 rounded-lg border border-stone-700 bg-stone-800/60 p-5 text-text-secondary">
          <strong className="font-semibold text-text-primary">We never ask for</strong> your real
          name, email address, phone number, home address, age or payment details. Please don’t give
          them to anyone in game.
        </p>

        <Section title="What we store, and why">
          <div className="space-y-4">
            {RECORDS.map(({ name, what, why, kept }) => (
              <article
                key={name}
                className="rounded-lg border border-stone-700 bg-stone-800/60 p-5 text-sm"
              >
                <h3 className="text-base font-semibold text-gold-400">{name}</h3>
                <dl className="mt-3 grid gap-x-4 gap-y-1 sm:grid-cols-[6rem_1fr] sm:gap-y-3">
                  <dt className="text-text-secondary">What</dt>
                  <dd className="mb-2 text-text-secondary sm:mb-0">{what}</dd>
                  <dt className="font-semibold text-gold-500">Why</dt>
                  <dd className="mb-2 text-text-primary sm:mb-0">{why}</dd>
                  <dt className="text-text-secondary">How long</dt>
                  <dd className="text-text-secondary">{kept}</dd>
                </dl>
              </article>
            ))}
          </div>
        </Section>

        <Section title="Who can see it">
          <List>
            <li>
              <Strong>Everyone:</Strong> your player name, levels, clan and hiscores and, while you
              are online, where you are on the website’s map.
            </li>
            <li>
              <Strong>Moderators and administrators:</Strong> your connection codes, device IDs,
              trades, reports and punishments, to enforce the rules. They must never share them.
              Moderators can’t see the codes and devices of anyone ranked above them.
            </li>
            <li>
              <Strong>Other companies:</Strong> the hosting and network providers that carry the
              site and the game. Discord and RSC Server List are involved only if you link Discord
              or vote, and YouTube only when you open a news post with a video in it.
            </li>
          </List>
        </Section>

        <Section title="What stays on your device">
          <p>
            One cookie keeps you logged in to the website, and another remembers how you like
            hiscores shown. Your browser or launcher also keeps your game settings, your map style,
            your player name if you tick “Remember username”, and the device ID. There are no
            advertising or tracking cookies.
          </p>
        </Section>

        <Section title="Your choices">
          <List>
            <li>
              Change your password or unlink Discord on your{' '}
              <Link href="/account" className={linkClass}>
                account page
              </Link>
              .
            </li>
            <li>
              To get a copy of your data, or to have it corrected or deleted, ask an administrator
              on{' '}
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                our Discord
              </a>
              . We will first check that the account is yours. We may keep what we need to uphold a
              ban, and deleted data stays in our backups until newer ones replace them.
            </li>
          </List>
        </Section>
      </div>
    </Container>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12 text-text-secondary">
      <h2 className="mb-4 font-adventure text-xl uppercase tracking-wide text-gold-400">{title}</h2>
      {children}
    </section>
  )
}

function List({ children }: { children: ReactNode }) {
  return <ul className="list-disc space-y-3 pl-5">{children}</ul>
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-text-primary">{children}</strong>
}
