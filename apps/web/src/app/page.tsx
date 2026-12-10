import { BrowserNavbar } from '../components/BrowserNavbar'
import { BrowserViewport } from '../components/BrowserViewport'
import { HistorySidebar } from '../components/HistorySidebar'

export default function HomePage() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#F4F4F2]">
      <BrowserNavbar />

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <BrowserViewport />
        <HistorySidebar />
      </div>
    </div>
  )
}
