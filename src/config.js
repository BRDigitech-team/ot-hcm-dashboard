
const cfg = window.OT_CONFIG || {}

export const CONFIG = {

  wr: {
    totalDocuments: cfg.totalDocumentsWR,
    monthlyDocuments: cfg.monthlyDocumentsWR,
    duplicateDetection: cfg.duplicateDetectionWR,
    archivingTrend: cfg.archivingTrendWR,
    archivedDocuments: cfg.archivedDocumentsWR,
  },

  dccRootId: cfg.dccRootId,
}


export const CS_BASE = window.location.pathname
