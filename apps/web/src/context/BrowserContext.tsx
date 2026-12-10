'use client'

import { useQueryClient } from '@tanstack/react-query'
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useReducer,
  useRef,
  useState,
} from 'react'
import { getSiteByAddress, recordVisit, searchSites } from '../lib/api'
import { StackEntry, VisitHow } from '../types/web'

interface NavState {
  stack: StackEntry[]
  cursor: number
}

type NavAction =
  | { type: 'PUSH'; entry: StackEntry; leavingScrollY?: number }
  | { type: 'BACK'; leavingScrollY?: number }
  | { type: 'FORWARD'; leavingScrollY?: number }
  | { type: 'UPDATE_ENTRY'; entryId: string; patch: Partial<StackEntry> }
  | { type: 'UPDATE_SCROLL'; entryId: string; scrollY: number }

function navReducer(state: NavState, action: NavAction): NavState {
  switch (action.type) {
    case 'PUSH': {
      const updatedCurrent =
        typeof action.leavingScrollY === 'number'
          ? { ...state.stack[state.cursor], scrollY: action.leavingScrollY }
          : state.stack[state.cursor]
      const nextStack = [
        ...state.stack.slice(0, state.cursor),
        updatedCurrent,
        action.entry,
      ]
      return { stack: nextStack, cursor: nextStack.length - 1 }
    }
    case 'BACK': {
      if (state.cursor <= 0) return state
      const nextStack = [...state.stack]
      if (typeof action.leavingScrollY === 'number') {
        nextStack[state.cursor] = {
          ...nextStack[state.cursor],
          scrollY: action.leavingScrollY,
        }
      }
      return { stack: nextStack, cursor: state.cursor - 1 }
    }
    case 'FORWARD': {
      if (state.cursor >= state.stack.length - 1) return state
      const nextStack = [...state.stack]
      if (typeof action.leavingScrollY === 'number') {
        nextStack[state.cursor] = {
          ...nextStack[state.cursor],
          scrollY: action.leavingScrollY,
        }
      }
      return { stack: nextStack, cursor: state.cursor + 1 }
    }
    case 'UPDATE_ENTRY': {
      const idx = state.stack.findIndex((e) => e.id === action.entryId)
      if (idx === -1) return state
      const nextStack = [...state.stack]
      nextStack[idx] = { ...nextStack[idx], ...action.patch }
      return { ...state, stack: nextStack }
    }
    case 'UPDATE_SCROLL': {
      const idx = state.stack.findIndex((e) => e.id === action.entryId)
      if (idx === -1) return state
      const nextStack = [...state.stack]
      nextStack[idx] = { ...nextStack[idx], scrollY: action.scrollY }
      return { ...state, stack: nextStack }
    }
    default:
      return state
  }
}

const INITIAL_STATE: NavState = {
  stack: [
    {
      id: 'initial-home',
      kind: 'home',
      address: 'zz://home',
      title: 'The .zz Directory',
      scrollY: 0,
    },
  ],
  cursor: 0,
}

interface BrowserContextValue {
  currentEntry: StackEntry
  canGoBack: boolean
  canGoForward: boolean
  isLoading: boolean
  currentPerson: string
  setCurrentPerson: (person: string) => void
  historyOpen: boolean
  toggleHistory: () => void
  publishInitialAddress: string
  openPublish: (initialAddress?: string) => void
  navigateTo: (
    rawAddress: string,
    leavingScrollY?: number,
    how?: VisitHow,
  ) => Promise<void>
  navigateToSearch: (rawQuery: string, leavingScrollY?: number) => Promise<void>
  goBack: () => void
  goForward: () => void
  goHome: () => void
  updateScroll: (entryId: string, scrollY: number) => void
}

const BrowserContext = createContext<BrowserContextValue | null>(null)

export function BrowserProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [nav, dispatch] = useReducer(navReducer, INITIAL_STATE)
  const [isLoading, setIsLoading] = useState(false)
  const [currentPerson, setCurrentPerson] = useState('Elena Brooks')
  const [historyOpen, setHistoryOpen] = useState(true)
  const [publishInitialAddress, setPublishInitialAddress] = useState('')
  const reqSeqRef = useRef(0)

  const currentEntry = nav.stack[nav.cursor]
  const canGoBack = nav.cursor > 0
  const canGoForward = nav.cursor < nav.stack.length - 1

  const normalize = (raw: string) =>
    raw
      .trim()
      .toLowerCase()
      .replace(/^(https?:\/\/|zz:\/\/)/, '')
      .replace(/\/+$/, '')
      .split('#')[0]

  const goHome = useCallback(() => {
    reqSeqRef.current += 1
    setIsLoading(false)
    dispatch({
      type: 'PUSH',
      entry: {
        id: `nav-${Date.now()}`,
        kind: 'home',
        address: 'zz://home',
        title: 'The .zz Directory',
        scrollY: 0,
      },
    })
  }, [])

  const openPublish = useCallback((initialAddress = '') => {
    reqSeqRef.current += 1
    setIsLoading(false)
    setPublishInitialAddress(initialAddress)
    dispatch({
      type: 'PUSH',
      entry: {
        id: `publish-${Date.now()}`,
        kind: 'publish',
        address: 'zz://publish',
        title: 'Publish a Site',
        scrollY: 0,
      },
    })
  }, [])

  const navigateToSearch = useCallback(
    async (rawQuery: string, leavingScrollY?: number) => {
      const query = rawQuery.trim()
      const entryId = `search-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const seq = ++reqSeqRef.current

      dispatch({
        type: 'PUSH',
        leavingScrollY,
        entry: {
          id: entryId,
          kind: 'search',
          address: query
            ? `zz://search?q=${encodeURIComponent(query)}`
            : 'zz://search',
          title: query ? `Search: ${query}` : 'Search',
          query,
          searchResults: [],
          totalSites: 0,
          scrollY: 0,
        },
      })

      if (!query) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      try {
        const data = await searchSites(query)
        dispatch({
          type: 'UPDATE_ENTRY',
          entryId,
          patch: {
            searchResults: data.results,
            totalSites: data.totalSites,
          },
        })
      } finally {
        if (seq === reqSeqRef.current) setIsLoading(false)
      }
    },
    [],
  )

  const navigateTo = useCallback(
    async (
      rawAddress: string,
      leavingScrollY?: number,
      how: VisitHow = 'typed',
    ) => {
      const trimmed = rawAddress.trim().toLowerCase()
      if (!trimmed || trimmed === 'zz://home' || trimmed === 'home') {
        goHome()
        return
      }
      if (trimmed === 'zz://publish' || trimmed === 'publish') {
        openPublish()
        return
      }
      if (trimmed.startsWith('zz://search')) {
        const q = rawAddress.split('?q=')[1] ?? ''
        await navigateToSearch(decodeURIComponent(q), leavingScrollY)
        return
      }

      const address = normalize(trimmed)
      const entryId = `nav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const seq = ++reqSeqRef.current

      dispatch({
        type: 'PUSH',
        leavingScrollY,
        entry: {
          id: entryId,
          kind: 'site',
          address,
          title: address,
          scrollY: 0,
        },
      })

      setIsLoading(true)
      try {
        const result = await getSiteByAddress(address)
        if (!result.found) {
          dispatch({
            type: 'UPDATE_ENTRY',
            entryId,
            patch: { kind: 'nowhere', title: `${address} — Nowhere` },
          })
          await recordVisit({
            person: currentPerson,
            address,
            title: address,
            how,
            found: false,
          })
        } else {
          dispatch({
            type: 'UPDATE_ENTRY',
            entryId,
            patch: {
              kind: 'site',
              address: result.site.address,
              title: result.site.title,
              site: result.site,
            },
          })
          await recordVisit({
            person: currentPerson,
            address: result.site.address,
            title: result.site.title,
            how,
            found: true,
          })
        }
        await queryClient.invalidateQueries({
          queryKey: ['history', currentPerson],
        })
      } catch {
        dispatch({
          type: 'UPDATE_ENTRY',
          entryId,
          patch: { kind: 'nowhere', title: `${address} — Nowhere` },
        })
      } finally {
        if (seq === reqSeqRef.current) setIsLoading(false)
      }
    },
    [currentPerson, goHome, navigateToSearch, openPublish, queryClient],
  )

  const goBack = useCallback(() => {
    if (!canGoBack) return
    reqSeqRef.current += 1
    setIsLoading(false)
    dispatch({ type: 'BACK' })
  }, [canGoBack])

  const goForward = useCallback(() => {
    if (!canGoForward) return
    reqSeqRef.current += 1
    setIsLoading(false)
    dispatch({ type: 'FORWARD' })
  }, [canGoForward])

  const updateScroll = useCallback((entryId: string, scrollY: number) => {
    dispatch({ type: 'UPDATE_SCROLL', entryId, scrollY })
  }, [])

  const toggleHistory = useCallback(() => {
    setHistoryOpen((prev) => !prev)
  }, [])

  return (
    <BrowserContext.Provider
      value={{
        currentEntry,
        canGoBack,
        canGoForward,
        isLoading,
        currentPerson,
        setCurrentPerson,
        historyOpen,
        toggleHistory,
        publishInitialAddress,
        openPublish,
        navigateTo,
        navigateToSearch,
        goBack,
        goForward,
        goHome,
        updateScroll,
      }}
    >
      {children}
    </BrowserContext.Provider>
  )
}

export function useBrowser() {
  const ctx = useContext(BrowserContext)
  if (!ctx) throw new Error('useBrowser must be used inside BrowserProvider')
  return ctx
}
