export interface SitePreview {
  address: string
  title: string
  author: string
  excerpt: string
  outgoingCount: number
}
export type ViewKind = 'home' | 'site' | 'search' | 'publish' | 'nowhere'

export interface SitePreview {
  address: string
  title: string
  author: string
  excerpt: string
  outgoingCount: number
}

export interface SiteDetail {
  address: string
  title: string
  author: string
  sanitizedHtml: string
  outgoingLinks: string[]
}

export interface StackEntry {
  id: string
  kind: ViewKind
  address: string
  title: string
  scrollY: number
  site?: SiteDetail
}
