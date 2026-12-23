import { useState } from 'react'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import Overview from './pages/Overview'
import FileIds from './pages/FileIds'
import Calendar from './pages/Calendar'
import { useHashRoute } from './lib/useHashRoute'
import { useTheme } from './lib/theme'

const PAGES = {
  overview: {
    title: 'Overview',
    subtitle: 'DCC document archiving at a glance',
    component: Overview,
  },
  fileids: {
    title: 'File ID Mapping',
    subtitle: 'Where each File ID appears in the DCC folder structure',
    component: FileIds,
  },
  calendar: {
    title: 'Archive Calendar',
    subtitle: 'Documents archived per day',
    component: Calendar,
  },
}

export default function App() {
  const route = useHashRoute()
  const [theme, toggleTheme] = useTheme()
  const [collapsed, setCollapsed] = useState(false)

  const page = PAGES[route.page] ? route.page : 'overview'
  const meta = PAGES[page]
  const title = page === 'fileids' && route.param ? `File ID ${route.param}` : meta.title
  const PageComponent = meta.component

  return (
    <div className="flex min-h-screen bg-bg text-fg">
      <Sidebar
        active={page}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-[1400px] px-3 py-6 lg:px-6">
          <Topbar title={title} subtitle={meta.subtitle} />
          <PageComponent key={`${page}-${route.param ?? ''}`} route={route} />
        </div>
      </main>
    </div>
  )
}
