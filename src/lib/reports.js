// Read a KPI number from a LiveReport payload.
// OpenText may return the value at the top level or on the first items row.
export function reportNumber(data, keys) {
  if (!data) return 0
  for (const key of keys) {
    if (data[key] != null && data[key] !== '') return Number(data[key]) || 0
  }
  const row = (data.items || []).find(Boolean)
  if (!row) return 0
  for (const key of keys) {
    if (row[key] != null && row[key] !== '') return Number(row[key]) || 0
  }
  return 0
}

export function reportRows(data) {
  return (data?.items || []).filter(Boolean)
}
