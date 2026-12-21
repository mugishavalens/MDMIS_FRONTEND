import { apiFetch } from '@/lib/api'
import type { DetectionSite, Mineral } from '@/lib/mdmis-data'

export interface Site extends DetectionSite {
  lastScanMethod: string
  // Attribution for sites imported from outside data, e.g.
  // "IPIS open data (ODC-BY 1.0)"; empty for MDMIS's own sites.
  dataSource?: string
  // A demo site shared read-only with every organisation.
  isShared?: boolean
  // The user's organisation owns it: scans, batches, incidents and drone
  // surveys can be added to it. Shared demo sites of others are read-only.
  isOwn?: boolean
}

// Backend stores minerals lowercase ("cassiterite"); MINERAL_META and the
// map's colour tables are keyed by the capitalised Mineral names.
function toMineral(raw: string): Mineral {
  return (raw.charAt(0).toUpperCase() + raw.slice(1)) as Mineral
}

function toSite(raw: Site): Site {
  return {
    ...raw,
    primaryMineral: toMineral(raw.primaryMineral),
    secondaryMinerals: raw.secondaryMinerals.map(toMineral),
  }
}

export async function fetchSites(): Promise<Site[]> {
  const raw = await apiFetch<Site[]>('/sites/')
  return raw.map(toSite)
}

export async function fetchSite(id: string): Promise<Site> {
  return toSite(await apiFetch<Site>(`/sites/${id}`))
}

export interface NewSite {
  name: string
  district: string
  lat: number
  lng: number
  primary_mineral: string
  secondary_minerals: string[]
  status: 'active' | 'surveying'
  depth_meters: number
}

// The backend keys sites by a short code (letters, digits, - and _, at most
// 32) that also names its 3D block. Made from the name plus a random tail so
// two organisations naming a site alike don't collide.
export function siteCode(name: string): string {
  const stem = name.normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toUpperCase().slice(0, 20)
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${stem || 'SITE'}-${tail}`
}

export async function createSite(site: NewSite): Promise<Site> {
  const raw = await apiFetch<Site>('/sites/', {
    method: 'POST',
    body: JSON.stringify({ id: siteCode(site.name), ...site }),
  })
  return toSite(raw)
}
