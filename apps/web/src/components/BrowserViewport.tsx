'use client'

import { useLayoutEffect, useRef } from 'react'
import { useBrowser } from '../context/BrowserContext'
import { HomeDirectoryView } from './HomeDirectoryView'
import { NowhereView } from './NowhereView'
import { PublishView } from './PublishView'
import { SandboxedPageFrame } from './SandboxedPageFrame'
import { SearchView } from './SearchView'

export function BrowserViewport() {
  const { currentEntry, isLoading, updateScroll } = useBrowser()
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)

  useLayoutEffect(() => {
    if (
      currentEntry.kind !== 'site' &&
      currentEntry.kind !== 'publish' &&
      scrollContainerRef.current
    ) {
      scrollContainerRef.current.scrollTop = currentEntry.scrollY || 0
    }
  }, [currentEntry.id, currentEntry.kind, currentEntry.scrollY])

  if (currentEntry.kind === 'publish') {
    return (
      <main className="flex-1 min-w-0 overflow-hidden bg-[#F4F4F2]">
        <PublishView />
      </main>
    )
  }

  if (currentEntry.kind === 'site') {
    if (isLoading && !currentEntry.site) {
      return (
        <main className="flex-1 flex items-center justify-center bg-white">
          <p className="text-sm font-mono text-zinc-500">
            Loading {currentEntry.address}…
          </p>
        </main>
      )
    }

    if (!currentEntry.site) return null

    return (
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white">
        <div className="h-9 shrink-0 bg-zinc-50 border-b border-zinc-200 px-4 flex items-center gap-2 text-xs text-zinc-600 truncate">
          <span className="font-medium text-zinc-900 truncate">
            {currentEntry.site.title}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-zinc-500 shrink-0">
            {currentEntry.site.address}
          </span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">By {currentEntry.site.author}</span>
        </div>

        <div className="flex-1 min-h-0">
          <SandboxedPageFrame
            key={currentEntry.id}
            entryId={currentEntry.id}
            title={currentEntry.site.title}
            sanitizedHtml={currentEntry.site.sanitizedHtml}
            initialScrollY={currentEntry.scrollY}
          />
        </div>
      </main>
    )
  }

  return (
    <main
      ref={scrollContainerRef}
      onScroll={(e) => updateScroll(currentEntry.id, e.currentTarget.scrollTop)}
      className="flex-1 overflow-y-auto bg-[#F4F4F2]"
    >
      {currentEntry.kind === 'home' && <HomeDirectoryView />}
      {currentEntry.kind === 'search' && (
        <SearchView
          key={currentEntry.id}
          query={currentEntry.query ?? ''}
          results={currentEntry.searchResults ?? []}
          totalSites={currentEntry.totalSites ?? 0}
        />
      )}
      {currentEntry.kind === 'nowhere' && (
        <NowhereView address={currentEntry.address} />
      )}
    </main>
  )
}
