import { History, Search, X } from 'lucide-react'

export function HistorySidebar() {
  return (
    <aside className="w-80 shrink-0 bg-white border-l border-zinc-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-zinc-200 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">History</h2>
          <p className="text-xs text-zinc-500">Per-person visit log</p>
        </div>
        <button
          type="button"
          aria-label="Close history"
          className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* History Search Bar */}
      <div className="p-3 border-b border-zinc-200">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            readOnly
            placeholder="Search history…"
            className="w-full h-8 pl-8 pr-3 bg-zinc-50 border border-zinc-200 rounded-md text-xs text-zinc-900 placeholder:text-zinc-400"
          />
        </div>
      </div>

      {/* Empty Skeleton Description */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <History className="w-5 h-5 text-zinc-400 mb-2" />
        <p className="text-xs font-medium text-zinc-700 mb-1">History Panel</p>
      </div>
    </aside>
  )
}
