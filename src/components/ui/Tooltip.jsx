// Shows a small dark bubble above the element on hover
export default function Tooltip({ label, children, className = '' }) {
  return (
    <div className={`group/tt relative ${className}`}>
      {children}
      <span className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg bg-fg px-2.5 py-1 text-xs font-medium text-bg opacity-0 shadow-lg transition-opacity group-hover/tt:opacity-100">
        {label}
      </span>
    </div>
  )
}