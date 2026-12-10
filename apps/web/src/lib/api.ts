import { SiteDetail, SitePreview } from '../types/web'

export async function getSites(): Promise<SitePreview[]> {
  const res = await fetch('/api/sites')
  if (!res.ok) throw new Error('Failed to load sites')
  const data = (await res.json()) as { sites?: SitePreview[] }
  return Array.isArray(data.sites) ? data.sites : []
}

export async function getSiteByAddress(
  address: string,
): Promise<{ found: true; site: SiteDetail } | { found: false }> {
  const res = await fetch(`/api/sites/${encodeURIComponent(address)}`)
  if (res.status === 404) {
    return { found: false }
  }
  if (!res.ok) {
    throw new Error('Failed to load site')
  }
  const data = (await res.json()) as { site: SiteDetail }
  return { found: true, site: data.site }
}
