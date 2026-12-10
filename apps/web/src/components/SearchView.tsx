'use client'

import { ArrowUpRight, Search } from 'lucide-react'
import { SyntheticEvent, useState } from 'react'
import { useBrowser } from '../context/BrowserContext'
import { SearchResult } from '../types/web'

interface SearchViewProps {
  query: string
  results: SearchResult[]
  totalSites: number
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  const terms = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (terms.length === 0) return <>{text}</>

  const regex = new RegExp(`(${terms.join('|')})`, 'gi')
  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="bg-amber-200/85 text-zinc-900 px-0.5 rounded-xs font-medium"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  )
}

export function SearchView({ query, results, totalSites }: SearchViewProps) {
  const { isLoading, navigateTo, navigateToSearch } = useBrowser()
  const [draft, setDraft] = useState(query)

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault()
    void navigateToSearch(draft)
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 mb-4">
          Search the Small Web
        </h1>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search prose across every .zz page…"
              className="w-full h-10 pl-10 pr-4 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-5 bg-zinc-900 text-white text-xs font-medium rounded-lg hover:bg-zinc-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 bg-white border border-zinc-200 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : !query ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-6 text-sm text-zinc-600">
          Try searching for{' '}
          <button
            type="button"
            onClick={() => {
              setDraft('asynchronous')
              void navigateToSearch('asynchronous')
            }}
            className="underline text-blue-700 cursor-pointer"
          >
            asynchronous
          </button>
          ,{' '}
          <button
            type="button"
            onClick={() => {
              setDraft('frequencies')
              void navigateToSearch('frequencies')
            }}
            className="underline text-blue-700 cursor-pointer"
          >
            frequencies
          </button>
          , or{' '}
          <button
            type="button"
            onClick={() => {
              setDraft('gradients')
              void navigateToSearch('gradients')
            }}
            className="underline text-blue-700 cursor-pointer"
          >
            gradients
          </button>
          .
        </div>
      ) : results.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-lg p-8">
          <p className="text-sm font-medium text-zinc-900 mb-1">
            No pages matched &ldquo;{query}&rdquo;
          </p>
          <p className="text-xs text-zinc-500">
            Searched titles, addresses, authors, and body prose across{' '}
            {totalSites} sites.
          </p>
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between text-xs text-zinc-500 pb-3 mb-4 border-b border-zinc-200">
            <span>
              Results for{' '}
              <span className="font-medium text-zinc-800">
                &ldquo;{query}&rdquo;
              </span>
            </span>
            <span className="font-mono tabular-nums">
              {results.length} of {totalSites}{' '}
              {totalSites === 1 ? 'site' : 'sites'}
            </span>
          </div>

          <div className="space-y-3">
            {results.map((r) => (
              <button
                key={r.address}
                type="button"
                onClick={() => void navigateTo(r.address, undefined, 'search')}
                className="w-full text-left bg-white border border-zinc-200 rounded-lg p-5 hover:border-zinc-400 transition-colors cursor-pointer group block"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-xs text-blue-700">
                    <HighlightedText text={r.address} query={query} />
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-700 shrink-0" />
                </div>

                <h2 className="text-base font-semibold text-zinc-900 group-hover:text-blue-700 transition-colors mb-2">
                  <HighlightedText text={r.title} query={query} />
                </h2>

                <p className="text-sm text-zinc-600 leading-relaxed mb-3">
                  <HighlightedText text={r.snippet} query={query} />
                </p>

                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>By {r.author}</span>
                  <span aria-hidden="true">·</span>
                  <span>Matched in {r.matchedIn.join(', ')}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
