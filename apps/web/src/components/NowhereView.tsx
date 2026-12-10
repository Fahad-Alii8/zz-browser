'use client'

import { ArrowLeft, Compass, FilePlus2 } from 'lucide-react'
import { useBrowser } from '../context/BrowserContext'

export function NowhereView({ address }: { address: string }) {
  const { canGoBack, goBack, goHome, openPublish } = useBrowser()

  return (
    <div className="max-w-xl mx-auto px-6 py-20">
      <div className="bg-white border border-zinc-200 rounded-xl p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-amber-700 mb-3">
          <Compass className="w-4 h-4" />
          <span>Nowhere · No such address</span>
        </div>
        <h1 className="text-2xl font-semibold text-zinc-900 mb-2">
          <span className="font-mono">{address}</span> could not be reached
        </h1>
        <p className="text-sm text-zinc-600 mb-6">
          No page has been published at this address on the .zz web.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {canGoBack && (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Go Back</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openPublish(address)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-zinc-300 text-zinc-800 text-xs font-medium rounded-lg hover:bg-zinc-50 cursor-pointer"
          >
            <FilePlus2 className="w-3.5 h-3.5" />
            <span>Publish at {address}</span>
          </button>
          <button
            type="button"
            onClick={goHome}
            className="px-3 py-2 text-xs text-zinc-600 hover:text-zinc-900 cursor-pointer"
          >
            Directory Home
          </button>
        </div>
      </div>
    </div>
  )
}
