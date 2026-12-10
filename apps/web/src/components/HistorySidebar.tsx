'use client'

import { useQuery } from '@tanstack/react-query'
import { History, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useBrowser } from '../context/BrowserContext'
import { getHistory } from '../lib/api'

export function HistorySidebar() {
  const {
    currentPerson,
    currentEntry,
    historyOpen,
    toggleHistory,
    navigateTo,
  } = useBrowser()
  const [filter, setFilter] = useState('')

  const { data: visits = [], isLoading } = useQuery({
    queryKey: ['history', currentPerson],
    queryFn: () => getHistory(currentPerson),
    enabled: Boolean(currentPerson),
  })

  const filteredVisits = useMemo(() => {
    const q = filter.trim().toLowerCase()
    if (!q) return visits
    return visits.filter(
      (v) =>
        v.address.toLowerCase().includes(q) ||
        v.title.toLowerCase().includes(q) ||
        v.how.toLowerCase().includes(q),
    )
  }, [filter, visits])

  if (!historyOpen) return null

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })

  return (
    <aside className="w-80 shrink-0 bg-white border-l border-zinc-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-zinc-900">History</h2>
          <p className="text-xs text-zinc-500 truncate">
            {currentPerson} ·{' '}
            <span className="tabular-nums">{visits.length}</span> visits
          </p>
        </div>
        <button
          type="button"
          onClick={toggleHistory}
          aria-label="Close history"
          className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-100 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-zinc-200">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter history…"
            className="w-full h-8 pl-8 pr-3 bg-zinc-50 border border-zinc-200 rounded-md text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-zinc-100 rounded animate-pulse" />
            ))}
          </div>
        ) : filteredVisits.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <History className="w-5 h-5 text-zinc-400 mb-2" />
            <p className="text-xs text-zinc-500">
              No visits found for {currentPerson}.
            </p>
          </div>
        ) : (
          filteredVisits.map((visit) => {
            const isActive = visit.address === currentEntry.address
            return (
              <button
                key={visit.id}
                type="button"
                onClick={() =>
                  void navigateTo(visit.address, undefined, 'history')
                }
                className={`w-full text-left px-4 py-3 transition-colors cursor-pointer block ${
                  isActive ? 'bg-blue-50/70' : 'hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2 mb-0.5">
                  <span
                    className={`text-xs font-medium truncate ${
                      visit.found ? 'text-zinc-900' : 'text-amber-800'
                    }`}
                  >
                    {visit.title}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 tabular-nums shrink-0">
                    {formatTime(visit.timestamp)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 truncate">
                  <span className="font-mono text-blue-700 truncate">
                    {visit.address}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{visit.how}</span>
                  {!visit.found && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700">Nowhere</span>
                    </>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>
    </aside>
  )
}
