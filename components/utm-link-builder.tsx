'use client'

import { useMemo, useState } from 'react'
import { Check, Clipboard, Link2 } from 'lucide-react'

const utmFields = [
  { name: 'utm_source', label: 'Source', placeholder: 'instagram, google, referral' },
  { name: 'utm_medium', label: 'Medium', placeholder: 'paid_social, cpc, email' },
  { name: 'utm_campaign', label: 'Campaign', placeholder: 'dhaka_apartment_launch' },
  { name: 'utm_content', label: 'Content (optional)', placeholder: 'reel_a, carousel_2' },
  { name: 'utm_term', label: 'Term (optional)', placeholder: 'living_room_design' },
] as const

export function UtmLinkBuilder() {
  const [destination, setDestination] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')

  const parsedDestination = useMemo(() => {
    if (!destination.trim()) return null
    try {
      const url = new URL(destination.trim())
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null
      return url
    } catch {
      return null
    }
  }, [destination])

  const campaignUrl = useMemo(() => {
    if (!parsedDestination || !values.utm_source?.trim() || !values.utm_medium?.trim() || !values.utm_campaign?.trim()) return ''
    const url = new URL(parsedDestination)
    for (const field of utmFields) {
      url.searchParams.delete(field.name)
      const value = values[field.name]?.trim()
      if (value) url.searchParams.set(field.name, value)
    }
    return url.toString()
  }, [parsedDestination, values])

  async function copyCampaignUrl() {
    if (!campaignUrl) return
    try {
      await navigator.clipboard.writeText(campaignUrl)
      setCopied(true)
      setCopyError('')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopyError('Clipboard access is unavailable. Select and copy the link above.')
    }
  }

  const hasDestination = destination.trim().length > 0

  return (
    <section className="utm-builder" aria-labelledby="utm-builder-title">
      <div className="utm-builder-heading">
        <div>
          <span className="growth-data-tag"><Link2 size={13} /> CAMPAIGN SETUP</span>
          <h3 id="utm-builder-title">Build a tagged landing link</h3>
          <p>Use consistent UTMs on public campaign links. This creates a URL only; it does not install a pixel or send data to an ad platform.</p>
        </div>
        <span className="growth-honesty">First-party setup tool</span>
      </div>

      <div className="utm-builder-layout">
        <div className="utm-builder-fields">
          <label className="utm-builder-field utm-builder-destination">
            <span>Public landing page URL <b>*</b></span>
            <input type="url" inputMode="url" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="https://your-studio-site.com/services" aria-invalid={hasDestination && !parsedDestination} />
            {hasDestination && !parsedDestination && <small>Enter a complete http or https URL without embedded credentials.</small>}
          </label>
          {utmFields.map((field) => (
            <label className="utm-builder-field" key={field.name}>
              <span>{field.label}{['utm_source', 'utm_medium', 'utm_campaign'].includes(field.name) && <b> *</b>}</span>
              <input value={values[field.name] ?? ''} onChange={(event) => setValues((current) => ({ ...current, [field.name]: event.target.value }))} placeholder={field.placeholder} maxLength={120} />
            </label>
          ))}
        </div>
        <div className="utm-builder-output">
          <label htmlFor="generated-campaign-url">Generated campaign URL</label>
          <textarea id="generated-campaign-url" value={campaignUrl} readOnly rows={3} placeholder="Add a valid URL, source, medium, and campaign to generate the link." />
          <div className="utm-builder-output-footer">
            <span>Keep values lowercase and use underscores instead of spaces.</span>
            <button className="studio-secondary-button" type="button" onClick={() => void copyCampaignUrl()} disabled={!campaignUrl}>
              {copied ? <Check size={14} /> : <Clipboard size={14} />}{copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          {copyError && <p className="growth-form-error" role="status">{copyError}</p>}
          <p className="utm-builder-note">UTM tags describe campaign context, not proof that a campaign caused a conversion. Leads entered in the CRM still need their source recorded and verified.</p>
        </div>
      </div>
    </section>
  )
}
