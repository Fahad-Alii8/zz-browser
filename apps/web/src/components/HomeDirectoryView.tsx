import { FilePlus2, Globe, Search } from 'lucide-react'

export function HomeDirectoryView() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      {/* Header + Search Bar + Action Buttons */}
      <div className="border-b border-zinc-200 pb-8 mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 mb-2">
          The .zz Directory
        </h1>
        <p className="text-sm text-zinc-600 max-w-2xl mb-6">
          Single-page HTML websites living in the database. Browse by address,
          search across page prose, or publish a new site.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              readOnly
              placeholder="Search prose across every .zz page…"
              className="w-full h-10 pl-10 pr-4 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 placeholder:text-zinc-400"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="h-10 px-4 bg-zinc-900 text-white text-xs font-medium rounded-lg whitespace-nowrap"
            >
              Search Web
            </button>
            <button
              type="button"
              className="h-10 px-4 inline-flex items-center gap-1.5 bg-white border border-zinc-300 text-zinc-800 text-xs font-medium rounded-lg whitespace-nowrap"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Publish a Site</span>
            </button>
          </div>
        </div>
      </div>

      {/* Empty Skeleton Placeholder for Sites Directory */}
      <div className="bg-white border border-dashed border-zinc-300 rounded-xl p-10 text-center">
        <Globe className="w-6 h-6 text-zinc-400 mx-auto mb-3" />
        <h2 className="text-sm font-semibold text-zinc-900 mb-1">
          Published Sites Directory
        </h2>
        <p className="text-xs text-zinc-500 max-w-md mx-auto">
          No sites loaded yet.
        </p>
      </div>
    </div>
  )
}
