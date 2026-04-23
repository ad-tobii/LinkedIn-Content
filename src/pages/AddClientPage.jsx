import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Brain } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { JobOverlay } from '../components/ui/JobOverlay'
import { triggerScrape } from '../services/n8n'
import { usePolling } from '../hooks/usePolling'

export function AddClientPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', role: '', industry: '', linkedinURL: '' })
  const [errors, setErrors] = useState({})
  const [jobId, setJobId] = useState(null)

  const [overlayOpen, setOverlayOpen] = useState(false)
  const [overlayStatus, setOverlayStatus] = useState('loading')
  const [overlayError, setOverlayError] = useState('')
  const [pendingClientId, setPendingClientId] = useState(null)

  usePolling(
    jobId,
    (job) => {
      const clientRecId = job.fields.Client?.[0]
      if (clientRecId) {
        setPendingClientId(clientRecId)
        setOverlayStatus('success')
      } else {
        setOverlayStatus('failed')
        setOverlayError('Client was created but the record ID was not returned. Check Airtable.')
      }
    },
    (err) => {
      const isTimeout = err.message.includes('taking too long')
      setOverlayStatus(isTimeout ? 'timeout' : 'failed')
      setOverlayError(err.message)
    }
  )

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.role.trim()) e.role = 'Role is required'
    if (!form.industry.trim()) e.industry = 'Industry is required'
    if (!form.linkedinURL.trim()) e.linkedinURL = 'LinkedIn URL is required'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const fieldErrors = validate()
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors)
      return
    }
    const newJobId = crypto.randomUUID()
    setOverlayStatus('loading')
    setOverlayError('')
    setOverlayOpen(true)
    try {
      await triggerScrape({ ...form, jobID: newJobId })
      setJobId(newJobId) // begin polling only after 200 response
    } catch {
      setOverlayStatus('failed')
      setOverlayError('Failed to reach the webhook. Check your N8N configuration.')
    }
  }

  function handleChange(field) {
    return (e) => {
      setForm((f) => ({ ...f, [field]: e.target.value }))
      setErrors((er) => ({ ...er, [field]: '' }))
    }
  }

  function handleOverlayClose() {
    if (overlayStatus === 'success' && pendingClientId) {
      navigate(`/client/${pendingClientId}`)
      return
    }
    // Error / timeout — close overlay so the user can retry with the form
    setOverlayOpen(false)
    setJobId(null)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-surface/60 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft size={14} /> Back
          </Button>
          <div className="flex items-center gap-2">
            <Brain size={15} className="text-accent-blue" />
            <span className="font-display font-semibold text-primary text-sm">Add New Client</span>
          </div>
        </div>
      </header>

      {/* Form — always rendered; overlay covers it when active */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-lg"
        >
          <div className="mb-8">
            <h1 className="font-display font-bold text-3xl text-primary">New Client</h1>
            <p className="text-muted text-sm mt-2 leading-relaxed">
              We&apos;ll scrape their LinkedIn profile, analyze their posts and engagers, and build
              a full intelligence report.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Full Name"
              placeholder="e.g. Jane Smith"
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
            />
            <Input
              label="Role / Title"
              placeholder="e.g. AI Automation Engineer"
              value={form.role}
              onChange={handleChange('role')}
              error={errors.role}
            />
            <Input
              label="Industry"
              placeholder="e.g. Tech"
              value={form.industry}
              onChange={handleChange('industry')}
              error={errors.industry}
            />
            <Input
              label="LinkedIn URL"
              placeholder="https://linkedin.com/in/..."
              value={form.linkedinURL}
              onChange={handleChange('linkedinURL')}
              error={errors.linkedinURL}
            />
            <Button type="submit" variant="primary" size="lg" className="w-full mt-2">
              Add Client &amp; Start Analysis
            </Button>
          </form>
        </motion.div>
      </div>

      <JobOverlay
        isOpen={overlayOpen}
        status={overlayStatus}
        errorMessage={overlayError}
        onClose={handleOverlayClose}
      />
    </div>
  )
}
