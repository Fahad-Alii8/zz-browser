'use client'

import { ArrowUpRight, Search } from 'lucide-react'
import { SitePreview } from '../src/types/web'

interface HomeDirectoryViewProps {
  sites: SitePreview[]
  onOpenSite: (address: string) => void
  onOpenSearch: () => void
  onOpenPublish: () => void
}

export function HomeDirectoryView({
  sites,
  onOpenSite,
  onOpenSearch,
  onOpenPublish,
}: HomeDirectoryViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="border-b border-zinc-200 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 mb-2">
            The .zz Directory
          </h1>
          <p className="text-sm text-zinc-600 max-w-xl">
            Single-page HTML websites written by strangers. Open a page, search
            across body prose, or publish your own.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="h-9 px-3.5 inline-flex items-center gap-1.5 bg-white border border-zinc-300 rounded-lg text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Web</span>
          </button>
          <button
            type="button"
            onClick={onOpenPublish}
            className="h-9 px-3.5 bg-zinc-900 text-white rounded-lg text-xs font-medium hover:bg-zinc-800 cursor-pointer"
          >
            Publish a Site
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sites.map((site) => (
          <button
            key={site.address}
            type="button"
            onClick={() => onOpenSite(site.address)}
            className="group text-left bg-white border border-zinc-200 rounded-lg p-5 hover:border-zinc-400 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-xs text-blue-700">
                {site.address}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-700" />
            </div>
            <h2 className="text-base font-semibold text-zinc-900 mb-1.5">
              {site.title}
            </h2>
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
    </div>
  )
}
