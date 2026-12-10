'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useBrowser } from '../context/BrowserContext'

interface SandboxedPageFrameProps {
  entryId: string
  title: string
  sanitizedHtml: string
  initialScrollY: number
}

export function SandboxedPageFrame({
  entryId,
  title,
  sanitizedHtml,
  initialScrollY,
}: SandboxedPageFrameProps) {
  const { navigateTo, updateScroll } = useBrowser()
  const iframeRef = useRef<HTMLIFrameElement | null>(null)
  const [mountScrollY] = useState(() => Math.round(initialScrollY || 0))

  const nonce = useMemo(() => {
    const bytes = new Uint8Array(12)
    crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  }, [entryId, sanitizedHtml])

  const srcDoc = useMemo(() => {
    return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';" />
    <title>${title.replace(/</g, '&lt;')}</title>
  </head>
  <body>
    ${sanitizedHtml}
    <script nonce="${nonce}">
      (function () {
        var id = ${JSON.stringify(entryId)};
        var targetY = ${mountScrollY};
        if (targetY > 0) {
          window.addEventListener('load', function () { window.scrollTo(0, targetY); }, { once: true });
        }

        var timer = null;
        window.addEventListener('scroll', function () {
          clearTimeout(timer);
          timer = setTimeout(function () {
            window.parent.postMessage({ type: 'zz:scroll', entryId: id, scrollY: window.scrollY }, '*');
          }, 80);
        }, { passive: true });

        document.addEventListener('click', function (e) {
          var el = e.target;
          while (el && el.tagName !== 'A') el = el.parentElement;
          if (!el) return;
          var href = el.getAttribute('href');
          if (!href || href.charAt(0) === '#') return;
          e.preventDefault();
          window.parent.postMessage({ type: 'zz:navigate', entryId: id, href: href, scrollY: window.scrollY }, '*');
        });
      })();
    </script>
  </body>
</html>`
  }, [entryId, mountScrollY, nonce, sanitizedHtml, title])

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        !iframeRef.current ||
        event.source !== iframeRef.current.contentWindow
      )
        return
      const data = event.data as {
        type?: string
        entryId?: string
        href?: string
        scrollY?: number
      }
      if (!data || data.entryId !== entryId) return

      if (data.type === 'zz:scroll' && typeof data.scrollY === 'number') {
        updateScroll(entryId, data.scrollY)
      } else if (data.type === 'zz:navigate' && typeof data.href === 'string') {
        void navigateTo(
          data.href,
          typeof data.scrollY === 'number' ? data.scrollY : 0,
        )
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [entryId, navigateTo, updateScroll])

  return (
    <iframe
      ref={iframeRef}
      key={entryId}
      title={title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="w-full h-full border-0 bg-white block"
    />
  )
}
