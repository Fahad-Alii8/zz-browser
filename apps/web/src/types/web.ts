export interface SitePreview {
  address: string
  title: string
  author: string
  excerpt: string
  outgoingCount: number
}
export type ViewKind = 'home' | 'site' | 'search' | 'publish' | 'nowhere'
export type VisitHow = 'typed' | 'link' | 'search' | 'history' | 'publish'

export interface SearchResult {
  address: string
  title: string
  author: string
  score: number
  snippet: string
  matchedIn: ('title' | 'address' | 'author' | 'body')[]
}

export interface StackEntry {
  id: string
  kind: ViewKind
  address: string
  title: string
  scrollY: number
  site?: SiteDetail
  query?: string
  searchResults?: SearchResult[]
  totalSites?: number
}

export interface PersonItem {
  slug: string
  name: string
  role: string
}

export interface VisitItem {
  id: string
  person: string
  address: string
  title: string
  how: VisitHow
  found: boolean
  timestamp: string
}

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
