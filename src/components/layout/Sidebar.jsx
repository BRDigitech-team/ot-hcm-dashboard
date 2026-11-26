import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileWarning,
  Files,
  Archive,
  PanelLeftClose,
  PanelLeftOpen,
  Moon,
  Sun,
} from 'lucide-react'
import { navigate } from '../../lib/useHashRoute'

export const NAV = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'employees', label: 'Employees', icon: Users },
  { key: 'calendar', label: 'Calendar', icon: CalendarDays },
  { key: 'missing', label: 'Missing Docs', icon: FileWarning },
  { key: 'pages', label: 'Pages', icon: Files },
]

export default function Sidebar({ active, collapsed, onToggleCollapse, theme, onToggleTheme }) {
  return (
    <aside
      className={`sticky top-0 h-screen shrink-0 self-start p-3 transition-all duration-300 ${
        collapsed ? 'w-[88px]' : 'w-[260px]'
      }`}
    >
      <div
        className={`flex h-full flex-col rounded-2xl border border-line bg-surface ${
          collapsed ? 'p-2' : 'p-3'
        }`}
      >
        {/* Brand */}
        <div className={`flex items-center py-2 ${collapsed ? 'justify-center' : 'justify-between px-1'}`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent text-accent-fg shadow-lg shadow-accent/30">
              <Archive size={18} />
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <div className="text-sm font-semibold">HCM Archive</div>
                <div className="text-[11px] text-muted">DACO · Digitization</div>
              </div>
            )}
          </div>
          {!collapsed && (
            <button
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <PanelLeftClose size={18} />
            </button>
          )}
        </div>

        {collapsed && (
          <button
            onClick={onToggleCollapse}
            title="Expand sidebar"
            className="mx-auto mt-1 rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <PanelLeftOpen size={18} />
          </button>
        )}

        <div className="my-3 h-px bg-line" />

        {!collapsed && (
          <div className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted">
            Menu
          </div>
        )}

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => {
            const Icon = item.icon
            const label = item.label
            const isActive = active === item.key || (item.key === 'employees' && active === 'employee')
            return (
              <button
                key={item.key}
                onClick={() => navigate(`/${item.key}`)}
                title={collapsed ? label : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  collapsed ? 'justify-center' : ''
                } ${
                  isActive
                    ? 'bg-accent text-accent-fg shadow-md shadow-accent/25'
                    : 'text-muted hover:bg-surface-2 hover:text-fg'
                }`}
              >
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="mt-auto">
          <button
            onClick={onToggleTheme}
            title="Toggle dark mode"
            className={`flex w-full items-center rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
          >
            <span className="flex items-center gap-3">
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
              {!collapsed && 'Dark Mode'}
            </span>
            {!collapsed && (
              <span
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  theme === 'dark' ? 'bg-accent' : 'bg-line'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                    theme === 'dark' ? 'left-[18px]' : 'left-0.5'
                  }`}
                />
              </span>
            )}
          </button>
        </div>
      </div>
    </aside>
  )
}