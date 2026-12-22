import { CONFIG, CS_BASE } from '../config'

async function readJson(res) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const text = await res.text()
  try {
    return JSON.parse(text.replace(/^\uFEFF/, '') || '{}')
  } catch {
    if (/<!doctype|<html/i.test(text)) {
      throw new Error('Session expired or the server returned a page instead of data. Please reload.')
    }
    throw new Error('The data source returned invalid JSON.')
  }
}

export async function fetchWR(name, params = {}) {
  
  if (import.meta.env.DEV) {
    const { getMock } = await import('./devMocks')
    return getMock(name, params)
  }

  
  const docId = CONFIG.docs[name]
  if (docId) {
    const qs = new URLSearchParams({ func: 'll', objId: String(docId), objAction: 'download', _: String(Date.now()) })
    const res = await fetch(`${CS_BASE}?${qs}`, { credentials: 'same-origin' })
    return readJson(res)
  }

  
  const wrId = CONFIG.wr[name]
  if (!wrId) throw new Error('NOT_CONFIGURED')

  const qs = new URLSearchParams({
    func: 'll',
    objId: String(wrId),
    objAction: 'RunReport',
    ...params,
    _: String(Date.now()), 
  })
  const res = await fetch(`${CS_BASE}?${qs}`, { credentials: 'same-origin' })
  return readJson(res)
}


export function nodeUrl(id, action = 'browse') {
  return `${CS_BASE}?func=ll&objId=${id}&objAction=${action}`
}