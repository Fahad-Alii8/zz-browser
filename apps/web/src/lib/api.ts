import { SitePreview } from '../types/web'

export async function getSites(): Promise<SitePreview[]> {
  const res = await fetch('/api/sites')
  if (!res.ok) {
    throw new Error('Failed to load sites')
  }
  const data = (await res.json()) as { sites?: SitePreview[] }
  return Array.isArray(data.sites) ? data.sites : []
}
