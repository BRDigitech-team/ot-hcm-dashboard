// IDs come from the shell WebReport (window.OT_CONFIG), so nothing is hardcoded per environment
const cfg = window.OT_CONFIG || {}

export const CONFIG = {
  // JSON WebReports
  wr: {
    totals: cfg.totalsWR,
    employees: cfg.employeesWR,
    employeesPage: cfg.employeesPageWR, // one page of employees with names (server-side paging)
    checklist: cfg.checklistWR,
    folderDetails: cfg.folderDetailsWR,
    calendar: cfg.calendarWR,
    allDocTypes: cfg.missingWR,
    trend: cfg.trendWR,
  },
  // JSON documents stored in OpenText (read as files)
  docs: {
    pages: cfg.pagesDocId,
  },
  hcmRootId: cfg.hcmRootId,
}

// e.g. /cs/cs or /otcs/cs.exe, the Content Server gateway this page runs on
export const CS_BASE = window.location.pathname