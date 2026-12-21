'use client'

import { useEffect, useState } from 'react'
import { Crosshair, Loader2, X } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { createSite, type Site } from '@/lib/api/sites'
import { MINERAL_OPTIONS } from '@/lib/api/scans'
import { ApiError } from '@/lib/api'
import { cn } from '@/lib/utils'

const mineralLabel = (m: string) => (m === 'unknown' ? 'Not known yet' : m.charAt(0).toUpperCase() + m.slice(1))

/** Register one of the organisation's own sites; scans, batches, incidents
 *  and drone surveys can then be recorded against it. */
export function AddSiteModal({ onClose, onCreated }: { onClose: () => void; onCreated: (site: Site) => void }) {
  const [name, setName] = useState('')
  const [district, setDistrict] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [mineral, setMineral] = useState('unknown')
  const [status, setStatus] = useState<'active' | 'surveying'>('surveying')
  const [locating, setLocating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKeyDown)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  function locateMe() {
    if (!navigator.geolocation) { setError('This browser cannot share its location; type the coordinates instead.'); return }
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6))
        setLng(pos.coords.longitude.toFixed(6))
        setLocating(false)
      },
      () => {
        setError('Location was not shared. Allow it in the browser, or type the coordinates.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 15000 },
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const la = Number(lat), lo = Number(lng)
    if (!name.trim()) { setError('Give the site a name.'); return }
    if (lat === '' || lng === '' || !Number.isFinite(la) || !Number.isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) {
      setError('Enter the location as latitude (-90 to 90) and longitude (-180 to 180), e.g. -1.9441 and 30.0619.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const site = await createSite({
        name: name.trim(), district: district.trim(), lat: la, lng: lo,
        primary_mineral: mineral, secondary_minerals: [], status, depth_meters: 0,
      })
      onCreated(site)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The site could not be saved. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = 'h-8 w-full rounded-md border border-border bg-background/60 px-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <Card
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-site-title"
        className="w-full max-w-md border-border bg-card shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
          <CardTitle id="add-site-title" className="text-sm">Add a site</CardTitle>
          <CardDescription className="pr-8">
            A mine, concession or area your team works on. Once it is added you can record scans,
            batches, incidents and drone surveys there.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-3">
            <label className="block space-y-1 text-xs">
              <span className="text-muted-foreground">Site name</span>
              <input autoFocus required maxLength={255} value={name} onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rutongo North pit" className={inputClass} />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="text-muted-foreground">District <span className="opacity-60">(optional)</span></span>
              <input maxLength={100} value={district} onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Rulindo" className={inputClass} />
            </label>

            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Location</span>
                <button type="button" onClick={locateMe} disabled={locating}
                  className="flex items-center gap-1 text-primary hover:underline disabled:opacity-60">
                  {locating ? <Loader2 className="size-3 animate-spin" /> : <Crosshair className="size-3" />}
                  Use my location
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input inputMode="decimal" aria-label="Latitude" value={lat} onChange={(e) => setLat(e.target.value)}
                  placeholder="Latitude, e.g. -1.9441" className={inputClass} />
                <input inputMode="decimal" aria-label="Longitude" value={lng} onChange={(e) => setLng(e.target.value)}
                  placeholder="Longitude, e.g. 30.0619" className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1 text-xs">
                <span className="text-muted-foreground">Main mineral</span>
                <select value={mineral} onChange={(e) => setMineral(e.target.value)} className={inputClass}>
                  {MINERAL_OPTIONS.map((m) => <option key={m} value={m}>{mineralLabel(m)}</option>)}
                </select>
              </label>
              <label className="block space-y-1 text-xs">
                <span className="text-muted-foreground">Stage</span>
                <select value={status} onChange={(e) => setStatus(e.target.value as 'active' | 'surveying')} className={inputClass}>
                  <option value="surveying">Exploring / surveying</option>
                  <option value="active">Being mined</option>
                </select>
              </label>
            </div>

            {error && (
              <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            )}
          </CardContent>
          <div className="flex justify-end gap-2 border-t border-border p-4">
            <button type="button" onClick={onClose}
              className="rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className={cn('flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90',
                submitting && 'opacity-70')}>
              {submitting && <Loader2 className="size-3 animate-spin" />}
              Add site
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}
