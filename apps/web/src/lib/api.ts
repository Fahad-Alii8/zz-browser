import {
  PersonItem,
  SearchResult,
  SiteDetail,
  SitePreview,
  VisitHow,
  VisitItem,
} from '../types/web'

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
  if (res.status === 404) return { found: false }
  if (!res.ok) throw new Error('Failed to load site')
  const data = (await res.json()) as { site: SiteDetail }
  return { found: true, site: data.site }
}

export async function publishSite(payload: {
  address: string
  title: string
  html: string
  author: string
}): Promise<SiteDetail> {
  const res = await fetch('/api/sites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = (await res.json()) as { site?: SiteDetail; message?: string }
  if (!res.ok || !data.site) {
    throw new Error(data.message || 'Could not publish site')
  }
  return data.site
}

export async function searchSites(query: string): Promise<{
  query: string
  results: SearchResult[]
  totalSites: number
}> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
  if (!res.ok) throw new Error('Search failed')
  return res.json()
}

export async function getPeople(): Promise<PersonItem[]> {
  const res = await fetch('/api/people')
  if (!res.ok) throw new Error('Failed to load people')
  const data = (await res.json()) as { people?: PersonItem[] }
  return Array.isArray(data.people) ? data.people : []
}

export async function getHistory(person: string): Promise<VisitItem[]> {
  const res = await fetch(`/api/history?person=${encodeURIComponent(person)}`)
  if (!res.ok) throw new Error('Failed to load history')
  const data = (await res.json()) as { visits?: VisitItem[] }
  return Array.isArray(data.visits) ? data.visits : []
}

export async function recordVisit(payload: {
  person: string
  address: string
  title: string
  how: VisitHow
  found: boolean
}): Promise<void> {
  await fetch('/api/visits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
