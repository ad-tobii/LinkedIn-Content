import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Save, CheckCircle, XCircle, Send, Copy, Check, AlertTriangle, RotateCcw } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { useClientStore } from '../clients/store'

const STATUS_COLORS = {
  Draft: 'yellow',
  Approved: 'teal',
  Posted: 'blue',
}

const TONE_LABELS = {
  'thought leadership': 'Thought Leadership',
  storytelling: 'Storytelling',
  educational: 'Educational',
  conversational: 'Conversational',
}

export function PostDetailPanel({ post, isOpen, onClose }) {
  const [draft, setDraft] = useState('')
  const [isDirty, setIsDirty] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false)

  const approvePost = useClientStore((s) => s.approvePost)
  const rejectPost = useClientStore((s) => s.rejectPost)
  const markPosted = useClientStore((s) => s.markPosted)
  const updateGeneratedPostText = useClientStore((s) => s.updateGeneratedPostText)

  useEffect(() => {
    if (post) {
      setDraft(post.fields.Post || '')
      setIsDirty(false)
      setShowUnsavedDialog(false)
    }
  }, [post?.id])

  function handleTextChange(e) {
    setDraft(e.target.value)
    setIsDirty(e.target.value !== (post?.fields.Post || ''))
  }

  async function handleSave() {
    setIsSaving(true)
    try {
      await updateGeneratedPostText(post.id, draft)
      setIsDirty(false)
    } finally {
      setIsSaving(false)
    }
  }

  function handleClose() {
    if (isDirty) {
      setShowUnsavedDialog(true)
    } else {
      onClose()
    }
  }

  async function handleSaveAndClose() {
    setIsSaving(true)
    try {
      await updateGeneratedPostText(post.id, draft)
      setIsDirty(false)
    } finally {
      setIsSaving(false)
    }
    setShowUnsavedDialog(false)
    onClose()
  }

  function handleDiscard() {
    setShowUnsavedDialog(false)
    setIsDirty(false)
    onClose()
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(draft)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!post) return null

  const { fields } = post

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Slide-in panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-card border-l border-border shadow-2xl z-[101] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <Badge variant={STATUS_COLORS[fields.Status] || 'default'}>{fields.Status}</Badge>
                {fields.Tone && (
                  <Badge variant="default">{TONE_LABELS[fields.Tone] || fields.Tone}</Badge>
                )}
                {fields.Topic && <Badge variant="purple" className="truncate max-w-[160px]">{fields.Topic}</Badge>}
              </div>
              <button
                onClick={handleClose}
                className="text-muted hover:text-primary transition-colors p-1.5 rounded-md hover:bg-surface ml-2 flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Editable content */}
            <div className="flex-1 overflow-y-auto p-6">
              <textarea
                value={draft}
                onChange={handleTextChange}
                className="w-full h-full min-h-[300px] bg-surface border border-border rounded-xl p-4 text-sm text-primary/90 leading-relaxed resize-none focus:outline-none focus:border-accent-blue/50 transition-colors placeholder:text-muted scrollbar-thin"
                placeholder="Post content…"
              />
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex-shrink-0 space-y-3">
              {/* Save row — only visible when dirty */}
              <AnimatePresence>
                {isDirty && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="flex items-center gap-2"
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex-1"
                    >
                      <Save size={13} /> {isSaving ? 'Saving…' : 'Save Changes'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setDraft(post.fields.Post || ''); setIsDirty(false) }}
                    >
                      <RotateCcw size={13} /> Revert
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Status actions */}
              <div className="flex items-center gap-2 flex-wrap">
                {fields.Status === 'Draft' && (
                  <>
                    <Button variant="teal" size="sm" onClick={() => approvePost(post.id)}>
                      <CheckCircle size={13} /> Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => { rejectPost(post.id); onClose() }}
                    >
                      <XCircle size={13} /> Reject
                    </Button>
                  </>
                )}
                {fields.Status === 'Approved' && (
                  <Button variant="primary" size="sm" onClick={() => markPosted(post.id)}>
                    <Send size={13} /> Mark as Posted
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={handleCopy} className="ml-auto">
                  {copied ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
                </Button>
              </div>

              {fields['Created At'] && (
                <p className="text-xs text-muted">
                  Created{' '}
                  {new Date(fields['Created At']).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              )}
            </div>
          </motion.div>

          {/* Unsaved changes dialog */}
          <AnimatePresence>
            {showUnsavedDialog && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[102] bg-black/40"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[103] bg-card border border-border rounded-2xl shadow-2xl p-6 w-full max-w-sm"
                >
                  <div className="flex items-start gap-3 mb-5">
                    <div className="w-9 h-9 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <AlertTriangle size={16} className="text-yellow-400" />
                    </div>
                    <div>
                      <p className="font-display font-semibold text-primary">Changes not saved</p>
                      <p className="text-muted text-sm mt-1 leading-relaxed">
                        You have unsaved edits. What would you like to do?
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSaveAndClose}
                      disabled={isSaving}
                      className="flex-1"
                    >
                      {isSaving ? 'Saving…' : 'Save'}
                    </Button>
                    <Button variant="danger" size="sm" onClick={handleDiscard} className="flex-1">
                      Discard
                    </Button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
