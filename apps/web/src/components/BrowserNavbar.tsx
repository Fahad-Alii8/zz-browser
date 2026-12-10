import {
  ArrowLeft,
  ArrowRight,
  CornerDownLeft,
  Globe,
  History,
  Home,
  Plus,
  UserCircle2,
} from 'lucide-react'

const navButton =
  'w-8 h-8 flex items-center justify-center rounded-lg transition-colors'

export function BrowserNavbar() {
  return (
    <header className="h-16 shrink-0 bg-white/90 backdrop-blur border-b border-zinc-200/80 px-5 flex items-center gap-6">
      {/* Left: Brand and navigation */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-mono text-xs font-bold tracking-tighter shadow-sm">
            zz
          </div>
          <span className="font-mono text-sm font-semibold tracking-tight text-zinc-900">
            zz-browser
          </span>
        </div>

        <div className="flex items-center gap-0.5 bg-zinc-100 rounded-xl p-1">
          <button
            type="button"
            aria-label="Back"
            className={`${navButton} text-zinc-400 hover:bg-white hover:text-zinc-700 hover:shadow-sm`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Forward"
            className={`${navButton} text-zinc-400 hover:bg-white hover:text-zinc-700 hover:shadow-sm`}
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Home"
            className={`${navButton} text-zinc-600 hover:bg-white hover:text-zinc-900 hover:shadow-sm`}
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center: Address bar */}
      <div className="flex-1 flex justify-center min-w-0">
        <div className="relative w-full max-w-2xl">
          <Globe className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            readOnly
            placeholder="Enter .zz address (e.g. tidepool.zz)"
            aria-label="Address bar"
            className="w-full h-10 pl-11 pr-14 bg-zinc-100 hover:bg-zinc-100/70 border border-transparent focus:bg-white focus:border-zinc-300 focus:ring-4 focus:ring-zinc-900/5 rounded-full font-mono text-xs sm:text-[13px] text-zinc-900 placeholder:text-zinc-400 outline-none transition"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-6 h-6 rounded-md bg-white border border-zinc-200 text-zinc-400 pointer-events-none">
            <CornerDownLeft className="w-3 h-3" />
          </div>
        </div>
      </div>

      {/* Right: Person picker, history, publish */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="relative">
          <UserCircle2 className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            aria-label="Browsing as"
            defaultValue=""
            className="h-9 pl-9 pr-8 bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg text-xs font-medium text-zinc-700 outline-none focus:ring-4 focus:ring-zinc-900/5 transition cursor-pointer"
          >
            <option value="" disabled>
              Browsing as…
            </option>
          </select>
        </div>

        <button
          type="button"
          className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-white border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-medium whitespace-nowrap transition"
        >
          <History className="w-3.5 h-3.5" />
          <span>History</span>
        </button>

        <button
          type="button"
          className="h-9 px-4 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold whitespace-nowrap shadow-sm shadow-indigo-600/20 transition"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Publish</span>
        </button>
      </div>
    </header>
  )
}
