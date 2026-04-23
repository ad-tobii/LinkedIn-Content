import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { JobOverlay } from '../../components/ui/JobOverlay'
import { triggerGenerate } from '../../services/n8n'
import { usePolling } from '../../hooks/usePolling'

const TONES = [
  { value: 'thought leadership', label: 'Thought Leadership' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'educational', label: 'Educational' },
  { value: 'conversational', label: 'Conversational' },
]

export function GeneratePostModal({ isOpen, onClose, clientId, onPostCreated }) {
  const [topic, setTopic] = useState('')
  const [tone, setTone] = useState('thought leadership')
  const [activeJobId, setActiveJobId] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const [overlayOpen, setOverlayOpen] = useState(false)
  const [overlayStatus, setOverlayStatus] = useState('loading')
  const [overlayError, setOverlayError] = useState('')

  usePolling(
    isLoading ? activeJobId : null,
    () => {
      setOverlayStatus('success')
      // overlay auto-closes after 1.2s → handleOverlayClose fires
    },
    (err) => {
      const isTimeout = err.message.includes('taking too long')
      setOverlayStatus(isTimeout ? 'timeout' : 'failed')
      setOverlayError(err.message)
      setIsLoading(false)
    }
  )

  async function handleGenerate() {
    if (!topic.trim()) return
    const newJobId = crypto.randomUUID()
    setIsLoading(true)
    setOverlayStatus('loading')
    setOverlayError('')
    setOverlayOpen(true)
    try {
      await triggerGenerate({ clientID: clientId, topic, tone, jobID: newJobId })
      setActiveJobId(newJobId)
    } catch {
      setIsLoading(false)
      setOverlayStatus('failed')
      setOverlayError('Failed to reach the generation service. Check your N8N configuration.')
    }
  }

  function handleOverlayClose() {
    setOverlayOpen(false)
    setActiveJobId(null)
    setIsLoading(false)
    if (overlayStatus === 'success') {
      handleClose()
      onPostCreated?.()
    }
  }

  function handleClose() {
    setTopic('')
    setTone('thought leadership')
    setActiveJobId(null)
    setIsLoading(false)
    setOverlayOpen(false)
    onClose()
  }

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose} title="Generate LinkedIn Post" size="md">
        <div className="space-y-5">
          <Input
            label="Topic"
            placeholder="e.g. Why most automation projects fail before they start"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-display font-semibold text-muted uppercase tracking-widest">
              Tone
            </label>
            <div className="grid grid-cols-2 gap-2">
              {TONES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setTone(t.value)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium border transition-all duration-200 ${
                    tone === t.value
                      ? 'bg-accent-blue/10 border-accent-blue/40 text-accent-blue'
                      : 'bg-surface border-border text-muted hover:border-accent-blue/20 hover:text-primary'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="primary"
            onClick={handleGenerate}
            disabled={!topic.trim()}
            className="w-full"
          >
            <Sparkles size={15} /> Generate Post
          </Button>
        </div>
      </Modal>

      <JobOverlay
        isOpen={overlayOpen}
        status={overlayStatus}
        errorMessage={overlayError}
        onClose={handleOverlayClose}
      />
    </>
  )
}
