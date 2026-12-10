import { BrowserNavbar } from '../components/BrowserNavbar'
import { HistorySidebar } from '../components/HistorySidebar'
import { HomeDirectoryView } from '../components/HomeDirectoryView'

export default function HomePage() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F7F7F5] text-zinc-900 antialiased">
      <BrowserNavbar />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <HomeDirectoryView />
        </main>

        <HistorySidebar />
      </div>
    </div>
  )
}
