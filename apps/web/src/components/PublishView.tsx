'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ShieldCheck } from 'lucide-react'
import { SyntheticEvent, useMemo, useState } from 'react'
import { useBrowser } from '../context/BrowserContext'
import { getPeople, publishSite } from '../lib/api'

const STARTER_HTML = `<style>
  body {
    font-family: Georgia, serif;
    max-width: 660px;
    margin: 40px auto;
    padding: 0 24px;
    line-height: 1.7;
    color: #1c1917;
  }
  a { color: #1d4ed8; }
</style>
<h1>Notes from My Desk</h1>
<p>
  This is a single-page site on the .zz web. Visit
  <a href="pixelgarden.zz">pixelgarden.zz</a> or <a href="nightarchive.zz">nightarchive.zz</a>.
</p>`

export function PublishView() {
  const queryClient = useQueryClient()
  const {
    currentPerson,
    publishInitialAddress,
    canGoBack,
    goBack,
    goHome,
    navigateTo,
  } = useBrowser()

  const { data: people = [] } = useQuery({
    queryKey: ['people'],
    queryFn: getPeople,
  })

  const [author, setAuthor] = useState(currentPerson)
  const [addressInput, setAddressInput] = useState(publishInitialAddress)
  const [title, setTitle] = useState('')
  const [html, setHtml] = useState(STARTER_HTML)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const normalizedAddress = useMemo(() => {
    const cleaned = addressInput
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/|zz:\/\/)/, '')
      .replace(/\/+$/, '')
    if (!cleaned) return ''
    return cleaned.includes('.') ? cleaned : `${cleaned}.zz`
  }, [addressInput])

  const previewSrcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
  </head>
  <body>${html}</body>
</html>`
  }, [html])

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const site = await publishSite({
        address: normalizedAddress,
        title,
        html,
        author,
      })
      await queryClient.invalidateQueries({ queryKey: ['sites'] })
      await navigateTo(site.address, undefined, 'publish')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish site')
      setSubmitting(false)
    }
  }

  return (
    <div className="h-full flex flex-col lg:flex-row">
      <form
        onSubmit={handleSubmit}
        className="w-full lg:w-1/2 p-6 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-col gap-4 overflow-y-auto"
      >
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">
            Publish a Site
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Claim a .zz address and write a single HTML document.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-medium text-zinc-700 mb-1">
              Publisher
            </span>
            <select
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full h-9 px-2.5 border border-zinc-300 rounded-lg text-sm bg-white"
            >
              {people.map((p) => (
                <option key={p.slug} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-zinc-700 mb-1">
              Address
            </span>
            <input
              type="text"
              required
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              placeholder="lantern.zz"
              className="w-full h-9 px-3 border border-zinc-300 rounded-lg font-mono text-sm"
            />
            {normalizedAddress && (
              <span className="block mt-1 text-[11px] font-mono text-zinc-500">
                Publishes to {normalizedAddress}
              </span>
            )}
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-medium text-zinc-700 mb-1">
            Page Title
          </span>
          <input
            type="text"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Notes from My Desk"
            className="w-full h-9 px-3 border border-zinc-300 rounded-lg text-sm"
          />
        </label>

        <label className="flex-1 flex flex-col min-h-[220px]">
          <span className="block text-xs font-medium text-zinc-700 mb-1">
            HTML Document
          </span>
          <textarea
            required
            value={html}
            onChange={(e) => setHtml(e.target.value)}
            spellCheck={false}
            className="flex-1 min-h-[220px] p-3 bg-zinc-50 border border-zinc-300 rounded-lg font-mono text-xs leading-relaxed"
          />
        </label>

        <div className="flex items-start gap-2 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
          <span>
            Scripts, inline event handlers, external CSS URLs, and unsafe links
            are stripped on the server and blocked by the sandboxed iframe.
          </span>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200">
          <button
            type="button"
            onClick={() => (canGoBack ? goBack() : goHome())}
            className="px-4 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-900 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-zinc-900 text-white text-xs font-medium rounded-lg hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Publishing…' : 'Publish Site'}
          </button>
        </div>
      </form>

      <div className="w-full lg:w-1/2 flex flex-col bg-white min-h-[300px]">
        <div className="px-4 py-2 border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-500 flex justify-between">
          <span>Sandboxed Preview</span>
          <span className="font-mono">{normalizedAddress || 'draft.zz'}</span>
        </div>
        <iframe
          title="Publish Preview"
          srcDoc={previewSrcDoc}
          sandbox="allow-scripts"
          className="flex-1 w-full border-0 bg-white block"
        />
      </div>
    </div>
  )
}
