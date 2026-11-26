import { useState } from 'react'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import Overview from './pages/Overview'
import Employees from './pages/Employees'
import EmployeeDetail from './pages/EmployeeDetail'
import Calendar from './pages/Calendar'
import MissingDocs from './pages/MissingDocs'
import Pages from './pages/Pages'
import { useHashRoute } from './lib/useHashRoute'
import { useTheme } from './lib/theme'

const PAGES = {
  overview: {
    title: 'Overview',
    subtitle: 'HCM document digitization at a glance',
    component: Overview,
  },
  employees: {
    title: 'Employees',
    subtitle: 'All archived employee files',
    component: Employees,
  },
  employee: {
    title: 'Employee',
    subtitle: 'Document checklist',
    component: EmployeeDetail,
  },
  calendar: {
    title: 'Archive Calendar',
    subtitle: 'Documents archived per day',
    component: Calendar,
  },
  missing: {
    title: 'Missing Documents',
    subtitle: 'Required documents not yet archived, across all employees',
    component: MissingDocs,
  },
  pages: {
    title: 'Pages Scanned',
    subtitle: 'Exact page counts of all archived documents',
    component: Pages,
  },
}

export default function App() {
  const route = useHashRoute()
  const [theme, toggleTheme] = useTheme()
  const [collapsed, setCollapsed] = useState(false)

  const page = PAGES[route.page] ? route.page : 'overview'
  const meta = PAGES[page]
  const title = page === 'employee' && route.param ? `Employee ${route.param}` : meta.title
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