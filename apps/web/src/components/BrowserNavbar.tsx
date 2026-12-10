'use client'

import { SyntheticEvent, useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  History,
  Home,
  Plus,
  Search,
} from 'lucide-react'
import { useBrowser } from '../context/BrowserContext'
import { useQuery } from '@tanstack/react-query'
import { getPeople } from '../lib/api'
export function BrowserNavbar() {
  const {
    currentEntry,
    canGoBack,
    canGoForward,
    isLoading,
    currentPerson,
    setCurrentPerson,
    historyOpen,
    toggleHistory,
    navigateTo,
    goBack,
    goForward,
    goHome,
  } = useBrowser()

  const { data: people = [] } = useQuery({
    queryKey: ['people'],
    queryFn: getPeople,
  })

  const [addressDraft, setAddressDraft] = useState(currentEntry.address)

  useEffect(() => {
    setAddressDraft(currentEntry.address)
  }, [currentEntry.address, currentEntry.id])

  const handleAddressSubmit = (e: SyntheticEvent) => {
    e.preventDefault()
    const target = addressDraft.trim()
    if (!target) return
    void navigateTo(target)
  }

  const statusLabel = isLoading
    ? 'Loading…'
    : addressDraft.trim() !== currentEntry.address
      ? 'Typed'
      : currentEntry.kind === 'nowhere'
        ? 'Nowhere'
        : currentEntry.kind === 'site'
          ? 'Shown'
          : undefined

  return (
    <header className="h-14 shrink-0 bg-white border-b border-zinc-200 px-4 flex items-center justify-between gap-4">
      {/* Left: Brand & Back / Forward / Home */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={goHome}
          className="font-mono text-base font-bold tracking-tight text-zinc-900 hover:text-blue-700 transition-colors cursor-pointer"
        >
          zz-browser
        </button>

        <div className="flex items-center gap-1 pl-2 border-l border-zinc-200">
          <button
            type="button"
            onClick={goBack}
            disabled={!canGoBack}
            aria-label="Back"
            title="Back"
            className="w-8 h-8 flex items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 disabled:text-zinc-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={goForward}
            disabled={!canGoForward}
            aria-label="Forward"
            title="Forward"
            className="w-8 h-8 flex items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 disabled:text-zinc-300 disabled:hover:bg-transparent cursor-pointer disabled:cursor-default"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={goHome}
            aria-label="Home"
            title="Home Directory"
            className="w-8 h-8 flex items-center justify-center rounded-md text-zinc-700 hover:bg-zinc-100 cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center: Working Address Bar + Placeholder Search */}
      <div className="flex-1 flex items-center gap-2 min-w-0 max-w-3xl">
        <form
          onSubmit={handleAddressSubmit}
          className="flex-1 relative min-w-0"
        >
          <input
            type="text"
            value={addressDraft}
            onChange={(e) => setAddressDraft(e.target.value)}
            onFocus={(e) => e.target.select()}
            placeholder="Enter .zz address (e.g. pixelgarden.zz)"
            aria-label="Address bar"
            className="w-full h-9 pl-3.5 pr-24 bg-zinc-100 border border-zinc-200 rounded-lg font-mono text-xs sm:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
          {statusLabel && (
            <span
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-[11px] pointer-events-none ${
                statusLabel === 'Nowhere'
                  ? 'text-amber-700 font-medium'
                  : 'text-zinc-500'
              }`}
            >
              {statusLabel}
            </span>
          )}
        </form>
      </div>

      {/* Right: Person Picker, History, Publish (wired in Steps 4 & 5) */}
      <div className="flex items-center gap-2.5 shrink-0">
        <select
          aria-label="Browsing as"
          value={currentPerson}
          onChange={(e) => setCurrentPerson(e.target.value)}
          className="h-9 px-2.5 bg-white border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        >
          {people.map((person) => (
            <option key={person.slug} value={person.name}>
              {person.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={toggleHistory}
          className={`h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium whitespace-nowrap cursor-pointer ${
            historyOpen
              ? 'bg-zinc-900 text-white border-zinc-900'
              : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>History</span>
        </button>

        <button
          type="button"
          className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Publish</span>
        </button>
      </div>
    </header>
  )
}
