# DCC Archive Dashboard

React + Vite dashboard for DCC document archiving in OpenText Content Server.

`npm install` · `npm run dev` (local, mock data) · `npm run build` (output in `dist/index.html`, paste into the WebReport reportview)

## LiveReports

| Dashboard data | LiveReport | Config key |
| --- | --- | --- |
| Total archived documents | `LiveReport_DCC_Total_Document_Count` | `totalDocumentsWR` |
| This month documents | `LiveReport_DCC_Monthly_Document_Count` | `monthlyDocumentsWR` |
| Unique File IDs + folder mapping | `Duplicate_Detection_LiveReport` | `duplicateDetectionWR` |
| Calendar counts + trends | `LiveReport_DCC_Archiving_Trend` | `archivingTrendWR` |
| Selected-date documents | `LiveReport_DCC_ArchivedDocuments` | `archivedDocumentsWR` |

Paste the WebReport IDs into `window.OT_CONFIG` in the reportview:

```js
window.OT_CONFIG = {
  dccRootId: 0,
  totalDocumentsWR: 0,
  monthlyDocumentsWR: 0,
  duplicateDetectionWR: 0,
  archivingTrendWR: 0,
  archivedDocumentsWR: 0,
}
```
