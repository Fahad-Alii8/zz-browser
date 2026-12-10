'use client'

import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, FilePlus2, Globe, Search } from 'lucide-react'
import { SyntheticEvent, useState } from 'react'
import { useBrowser } from '../context/BrowserContext'
import { getSites } from '../lib/api'

export function HomeDirectoryView() {
  const { navigateTo, navigateToSearch, openPublish } = useBrowser()
  const [query, setQuery] = useState('')

  const {
    data: sites = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['sites'],
    queryFn: getSites,
  })

  const handleSearch = (e: SyntheticEvent) => {
    e.preventDefault()
    void navigateToSearch(query)
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="border-b border-zinc-200 pb-8 mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 mb-2">
          The .zz Directory
        </h1>
        <p className="text-sm text-zinc-600 max-w-2xl mb-6">
          Single-page HTML websites living in the database. Click any site
          below, or enter an address above.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <form onSubmit={handleSearch} className="flex flex-1 max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search prose across every .zz page…"
                className="w-full h-10 pl-10 pr-4 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              className="h-10 px-4 bg-zinc-900 text-white text-xs font-medium rounded-lg whitespace-nowrap hover:bg-zinc-800 shrink-0 cursor-pointer"
            >
              Search Web
            </button>
          </form>

          <button
            type="button"
            onClick={() => openPublish()}
            className="h-10 px-4 inline-flex items-center justify-center gap-1.5 bg-white border border-zinc-300 text-zinc-800 text-xs font-medium rounded-lg whitespace-nowrap hover:bg-zinc-50 shrink-0 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Publish a Site</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-zinc-700">Published Sites</h2>
        <span className="text-xs font-mono text-zinc-500 tabular-nums">
          {sites.length} sites
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 bg-white border border-zinc-200 rounded-lg animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-white border border-red-200 rounded-xl p-8 text-center text-xs text-red-700">
          Could not connect to API. Make sure the NestJS server is running on
          port 4000.
        </div>
      ) : sites.length === 0 ? (
        <div className="bg-white border border-dashed border-zinc-300 rounded-xl p-10 text-center">
          <Globe className="w-6 h-6 text-zinc-400 mx-auto mb-3" />
          <p className="text-xs text-zinc-500">
            No sites found. Run npm run seed first.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sites.map((site) => (
            <button
              key={site.address}
              type="button"
              onClick={() => void navigateTo(site.address, undefined, 'link')}
              className="group text-left bg-white border border-zinc-200 rounded-lg p-5 hover:border-zinc-400 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-xs text-blue-700">
                  {site.address}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-700" />
              </div>
              <h3 className="text-base font-semibold text-zinc-900 group-hover:text-blue-700 transition-colors mb-1.5">
                {site.title}
              </h3>
              <p className="text-sm text-zinc-600 line-clamp-2 mb-3">
                {site.excerpt}
              </p>
              <div className="text-xs text-zinc-500 flex items-center gap-2 pt-2.5 border-t border-zinc-100">
                <span>By {site.author}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{site.outgoingCount} links</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
