import { useState, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Check, AlertCircle, ShieldCheck } from 'lucide-react'
import { CONTACT_CONTENT } from '@/data/landingContent'

type Status = 'idle' | 'submitting' | 'success' | 'error'

type Props = {
  prefillInterest?: 'proposal' | 'live-visit'
}

export function ContactForm({ prefillInterest = 'proposal' }: Props) {
  const labels = CONTACT_CONTENT.formLabels
  const [status, setStatus] = useState<Status>('idle')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'submitting') return

    const form = e.currentTarget
    const formData = new FormData(form)
    const payload = {
      fullName: String(formData.get('fullName') ?? '').trim(),
      company: String(formData.get('company') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      eventDate: String(formData.get('eventDate') ?? '').trim(),
      participants: String(formData.get('participants') ?? '').trim(),
      message: String(formData.get('message') ?? '').trim(),
      interest: prefillInterest,
      submittedAt: new Date().toISOString(),
    }

    if (!payload.fullName || !payload.email) {
      setStatus('error')
      return
    }

    setStatus('submitting')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setStatus('success')
      form.reset()
    } catch (err) {
      console.error('[ContactForm] submit failed:', err)
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl border border-cyber-blue/40 bg-cyber-blue/5 p-10 text-center backdrop-blur-md"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cyber-blue/20">
          <Check size={28} className="text-cyber-blue" strokeWidth={2} />
        </div>
        <h3 className="mt-6 font-display text-3xl tracking-wider text-white">
          {labels.successTitle}
        </h3>
        <p className="mx-auto mt-4 max-w-md font-cyber text-base text-white/70">
          {labels.successBody}
        </p>
      </motion.div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={labels.fullName} name="fullName" required autoComplete="name" />
        <Field label={labels.company} name="company" autoComplete="organization" />
      </div>

      <Field label={labels.email} name="email" type="email" required autoComplete="email" />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={labels.eventDate} name="eventDate" type="date" />
        <SelectField
          label={labels.participants}
          name="participants"
          options={CONTACT_CONTENT.participantsOptions}
        />
      </div>

      <TextareaField label={labels.message} name="message" rows={3} />

      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="flex flex-col items-start gap-3">
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="group relative inline-flex items-center justify-center gap-3 rounded-full border border-cyber-blue/40 bg-cyber-blue/10 px-8 py-4 font-display text-lg tracking-widest text-cyber-blue backdrop-blur-md transition hover:border-cyber-blue hover:bg-cyber-blue/20 hover:shadow-cyber-blue active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 sm:text-xl"
          >
            <span className="drop-shadow-[0_0_10px_rgba(0,174,239,0.5)]">
              {status === 'submitting' ? labels.submitting : labels.submit}
            </span>
            <Send
              size={18}
              className="transition-transform group-hover:translate-x-1"
              strokeWidth={1.8}
            />
          </button>

          {/* Microcopy trust badges — sit immediately under the CTA where the
              decision happens. +15-22% lift in benchmark studies. */}
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-cyber text-[0.6rem] tracking-[0.25em] text-white/55 sm:text-[0.65rem]">
            {CONTACT_CONTENT.trustBadges.map((badge) => (
              <li key={badge} className="flex items-center gap-1.5">
                <Check size={11} className="text-cyber-blue/80" strokeWidth={2.5} />
                <span>{badge}</span>
              </li>
            ))}
          </ul>
        </div>

        <AnimatePresence>
          {status === 'error' && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 font-cyber text-xs text-cyber-pink"
            >
              <AlertCircle size={14} strokeWidth={2} />
              <span>{labels.errorBody}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* GDPR / privacy reassurance — legal hygiene + trust. */}
      <p className="flex items-start gap-2 pt-2 font-cyber text-[0.65rem] leading-relaxed text-white/40 sm:text-xs">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-white/35" strokeWidth={1.8} />
        <span>{CONTACT_CONTENT.privacyNote}</span>
      </p>
    </form>
  )
}

type FieldProps = {
  label: string
  name: string
  type?: string
  required?: boolean
  autoComplete?: string
}

function Field({ label, name, type = 'text', required, autoComplete }: FieldProps) {
  return (
    <label className="block">
      <span className="block font-cyber text-[0.6rem] tracking-[0.3em] text-white/50">
        {label}
        {required && <span className="ml-1 text-cyber-pink">*</span>}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        className="mt-2 w-full rounded-lg border border-white/10 bg-cyber-panel/40 px-4 py-3 font-cyber text-base text-white placeholder-white/30 transition focus:border-cyber-blue/60 focus:bg-cyber-panel/60"
      />
    </label>
  )
}

function TextareaField({ label, name, rows }: { label: string; name: string; rows: number }) {
  return (
    <label className="block">
      <span className="block font-cyber text-[0.6rem] tracking-[0.3em] text-white/50">{label}</span>
      <textarea
        name={name}
        rows={rows}
        className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-cyber-panel/40 px-4 py-3 font-cyber text-base text-white placeholder-white/30 transition focus:border-cyber-blue/60 focus:bg-cyber-panel/60"
      />
    </label>
  )
}

function SelectField({
  label,
  name,
  options,
}: {
  label: string
  name: string
  options: ReadonlyArray<{ value: string; label: string }>
}) {
  return (
    <label className="block">
      <span className="block font-cyber text-[0.6rem] tracking-[0.3em] text-white/50">{label}</span>
      <select
        name={name}
        defaultValue=""
        className="mt-2 w-full rounded-lg border border-white/10 bg-cyber-panel/40 px-4 py-3 font-cyber text-base text-white transition focus:border-cyber-blue/60 focus:bg-cyber-panel/60"
      >
        <option value="" disabled>
          —
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-cyber-bg text-white">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
