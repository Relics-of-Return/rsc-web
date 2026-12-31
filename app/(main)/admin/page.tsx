'use client'

import { useState } from 'react'

import { AbuseReports } from '@/components/admin/AbuseReports'
import { BetaTesters } from '@/components/admin/BetaTesters'
import { CommandLog } from '@/components/admin/CommandLog'
import { EventManagement } from '@/components/admin/EventManagement'
import { GuideManagement } from '@/components/admin/GuideManagement'
import { Information } from '@/components/admin/Information'
import { NewsManagement } from '@/components/admin/NewsManagement'
import { PollManagement } from '@/components/admin/PollManagement'
import { SiteSettings } from '@/components/admin/SiteSettings'
import { StaffOnly } from '@/components/admin/StaffOnly'
import { tabClass } from '@/components/admin/StaffTabs'
import { TradeLog } from '@/components/admin/TradeLog'
import { Container } from '@/components/ui/Container'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { isAdministrator } from '@/data/ranks'
import { useAuth } from '@/hooks/useAuth'

export default function AdminPage() {
  return (
    <StaffOnly>
      <StaffTools />
    </StaffOnly>
  )
}

function StaffTools() {
  const { rank } = useAuth()
  const [activeTab, setActiveTab] = useState<
    'reports' | 'trades' | 'beta' | 'events' | 'info' | 'logs' | 'news' | 'polls' | 'guides' | 'settings'
  >('reports')

  return (
    <Container className="py-16">
      <SectionTitle eyebrow="Administration" title="Staff Tools" align="left" />

      <div className="mt-10">
        <div className="overflow-x-auto border-b border-stone-700" role="tablist" aria-label="Administration tools">
          <div className="flex min-w-max gap-1">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reports'}
              aria-controls="admin-panel-reports"
              onClick={() => setActiveTab('reports')}
              className={tabClass(activeTab === 'reports')}
            >
              Abuse Reports
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'trades'}
              aria-controls="admin-panel-trades"
              onClick={() => setActiveTab('trades')}
              className={tabClass(activeTab === 'trades')}
            >
              Trades
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'beta'}
              aria-controls="admin-panel-beta"
              onClick={() => setActiveTab('beta')}
              className={tabClass(activeTab === 'beta')}
            >
              Beta Testers
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'events'}
              aria-controls="admin-panel-events"
              onClick={() => setActiveTab('events')}
              className={tabClass(activeTab === 'events')}
            >
              Events
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'info'}
              aria-controls="admin-panel-info"
              onClick={() => setActiveTab('info')}
              className={tabClass(activeTab === 'info')}
            >
              Information
            </button>
            {isAdministrator(rank) && (
              <>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'logs'}
                  aria-controls="admin-panel-logs"
                  onClick={() => setActiveTab('logs')}
                  className={tabClass(activeTab === 'logs')}
                >
                  Command Log
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'news'}
                  aria-controls="admin-panel-news"
                  onClick={() => setActiveTab('news')}
                  className={tabClass(activeTab === 'news')}
                >
                  News Management
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'polls'}
                  aria-controls="admin-panel-polls"
                  onClick={() => setActiveTab('polls')}
                  className={tabClass(activeTab === 'polls')}
                >
                  Polls
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'guides'}
                  aria-controls="admin-panel-guides"
                  onClick={() => setActiveTab('guides')}
                  className={tabClass(activeTab === 'guides')}
                >
                  Guide Management
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  aria-controls="admin-panel-settings"
                  onClick={() => setActiveTab('settings')}
                  className={tabClass(activeTab === 'settings')}
                >
                  Site Settings
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-6">
          {activeTab === 'reports' && (
            <div id="admin-panel-reports" role="tabpanel" aria-label="Abuse Reports">
              <AbuseReports />
            </div>
          )}
          {activeTab === 'trades' && (
            <div id="admin-panel-trades" role="tabpanel" aria-label="Trades">
              <TradeLog />
            </div>
          )}
          {activeTab === 'beta' && (
            <div id="admin-panel-beta" role="tabpanel" aria-label="Beta Testers">
              <BetaTesters />
            </div>
          )}
          {activeTab === 'events' && (
            <div id="admin-panel-events" role="tabpanel" aria-label="Events">
              <EventManagement admin={isAdministrator(rank)} />
            </div>
          )}
          {activeTab === 'info' && (
            <div id="admin-panel-info" role="tabpanel" aria-label="Information">
              <Information />
            </div>
          )}
          {activeTab === 'logs' && isAdministrator(rank) && (
            <div id="admin-panel-logs" role="tabpanel" aria-label="Command Log">
              <CommandLog />
            </div>
          )}
          {activeTab === 'news' && isAdministrator(rank) && (
            <div id="admin-panel-news" role="tabpanel" aria-label="News Management">
              <NewsManagement />
            </div>
          )}
          {activeTab === 'polls' && isAdministrator(rank) && (
            <div id="admin-panel-polls" role="tabpanel" aria-label="Polls">
              <PollManagement />
            </div>
          )}
          {activeTab === 'guides' && isAdministrator(rank) && (
            <div id="admin-panel-guides" role="tabpanel" aria-label="Guide Management">
              <GuideManagement />
            </div>
          )}
          {activeTab === 'settings' && isAdministrator(rank) && (
            <div id="admin-panel-settings" role="tabpanel" aria-label="Site Settings">
              <SiteSettings />
            </div>
          )}
        </div>
      </div>
    </Container>
  )
}
