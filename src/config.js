
const cfg = window.OT_CONFIG || {}

export const CONFIG = {

  wr: {
    totals: cfg.totalsWR,
    employees: cfg.employeesWR,
    employeesPage: cfg.employeesPageWR,
    folderDetails: cfg.folderDetailsWR,
    calendar: cfg.calendarWR,
    allDocTypes: cfg.missingWR,
    trend: cfg.trendWR,
  },

  docs: {},
  hcmRootId: cfg.hcmRootId,
}


export const CS_BASE = window.location.pathname