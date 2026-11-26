import { useEffect, useRef, useState } from 'react'
import { FileDown, Loader2 } from 'lucide-react'
import Modal from '../ui/Modal'
import { ErrorState } from '../ui/Card'
import { useEmployeeChecklist } from './EmployeeChecklist'
import { createChecklistDocx, saveBlob } from '../../lib/checklistDocx'

// Page width of the preview (the form itself is US Letter, 612pt)
const PREVIEW_WIDTH = '712pt'
// Cell padding Word takes from the table style (108 twips = 5.4pt), not drawn by docx-preview
const CELL_PADDING = '5.4pt'

// employee = { employeeId, folderId, name? } – the name is written into the Word checklist when we have it
export default function ChecklistPreviewModal({ employee, onClose }) {
  return (
    <Modal
      open={!!employee}
      onClose={onClose}
      title={employee ? `Checklist · Employee ${employee.employeeId}${employee.name ? ` · ${employee.name}` : ''}` : ''}
      subtitle="Checklist of documents recruitment"
      width="max-w-5xl"
    >
      {employee && <PreviewBody key={employee.folderId} employee={employee} />}
    </Modal>
  )
}

function PreviewBody({ employee }) {
  const data = useEmployeeChecklist(employee.folderId)
  const containerRef = useRef(null)
  const [blob, setBlob] = useState(null)
  const [rendering, setRendering] = useState(true)
  const [renderError, setRenderError] = useState(null)

  useEffect(() => {
    if (data.loading || data.error) return
    let cancelled = false

    ;(async () => {
      try {
        setRendering(true)
        setRenderError(null)
        const file = await createChecklistDocx({
          employeeId: employee.employeeId,
          employeeName: employee.name || '',
          rows: data.checklist.rows,
        })
        if (cancelled) return
        setBlob(file)

        const { renderAsync } = await import('docx-preview')
        if (cancelled || !containerRef.current) return
        containerRef.current.innerHTML = ''
        await renderAsync(file, containerRef.current, undefined, {
          inWrapper: true,
          breakPages: true,
          renderHeaders: true,
          renderFooters: true,
          ignoreLastRenderedPageBreak: true,
        })

        // wider page and the table-style cell padding, so the preview isn't cramped
        containerRef.current.querySelectorAll('section.docx').forEach((s) => {
          s.style.width = PREVIEW_WIDTH
        })
        containerRef.current.querySelectorAll('section.docx td').forEach((td) => {
          td.style.paddingLeft = CELL_PADDING
          td.style.paddingRight = CELL_PADDING
        })
      } catch (e) {
        console.error(e)
        if (!cancelled) setRenderError(e)
      } finally {
        if (!cancelled) setRendering(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [data.loading, data.error, data.checklist, employee.employeeId, employee.name])

  if (data.error) return <ErrorState error={data.error} />

  const { checklist } = data

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-muted">
          {data.loading
            ? 'Loading checklist…'
            : `${checklist.requiredFound} / ${checklist.requiredTotal} required documents archived · ${checklist.pct}% complete`}
        </div>
        <button
          onClick={() => blob && saveBlob(blob, `Checklist_${employee.employeeId}.docx`)}
          disabled={!blob}
          className="inline-flex items-center gap-2 rounded-xl bg-accent px-3.5 py-2 text-sm font-medium text-accent-fg shadow-md shadow-accent/25 transition hover:opacity-90 disabled:opacity-50"
        >
          <FileDown size={15} />
          Download checklist
        </button>
      </div>

      <div className="relative min-h-[420px] overflow-auto rounded-xl border border-line">
        {(data.loading || rendering) && !renderError && (
          <div className="absolute inset-0 z-10 grid place-items-center bg-surface/80 text-sm text-muted">
            <span className="flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Preparing checklist…
            </span>
          </div>
        )}
        {renderError ? (
          <ErrorState message="The checklist preview could not be displayed. You can still download it." />
        ) : (
          // images (the logo) are hidden in the preview
          <div ref={containerRef} className="[&_img]:hidden" />
        )}
      </div>
    </div>
  )
}