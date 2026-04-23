import { useState } from 'react'
import { CheckCircle, XCircle, Send, Copy, ChevronDown, ChevronUp, Check } from 'lucide-react'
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

export function GeneratedPostCard({ post, onOpen }) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const approvePost = useClientStore((s) => s.approvePost)
  const rejectPost = useClientStore((s) => s.rejectPost)
  const markPosted = useClientStore((s) => s.markPosted)

  const { fields } = post
  const text = fields.Post || ''
  const preview = text.slice(0, 220)
  const isLong = text.length > 220

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      onClick={onOpen}
      className="bg-surface border border-border rounded-xl p-5 hover:border-accent-blue/30 cursor-pointer transition-all duration-200 hover:shadow-md hover:shadow-accent-blue/5"
    >
      {/* Meta row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-wrap gap-2">
          <Badge variant={STATUS_COLORS[fields.Status] || 'default'}>{fields.Status}</Badge>
          {fields.Tone && (
            <Badge variant="default">{TONE_LABELS[fields.Tone] || fields.Tone}</Badge>
          )}
          {fields.Topic && <Badge variant="purple">{fields.Topic}</Badge>}
        </div>
        <span className="text-xs text-muted whitespace-nowrap flex-shrink-0">
          {fields['Created At']
            ? new Date(fields['Created At']).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })
            : ''}
        </span>
      </div>

      {/* Post text */}
      <p className="text-sm text-primary/85 leading-relaxed whitespace-pre-wrap">
        {expanded ? text : preview}
        {isLong && !expanded ? '...' : ''}
      </p>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-accent-blue mt-2 flex items-center gap-1 hover:underline"
        >
          {expanded ? (
            <>
              <ChevronUp size={12} /> Show less
            </>
          ) : (
            <>
              <ChevronDown size={12} /> Show more
            </>
          )}
        </button>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4 flex-wrap" onClick={(e) => e.stopPropagation()}>
        {fields.Status === 'Draft' && (
          <>
            <Button variant="teal" size="sm" onClick={() => approvePost(post.id)}>
              <CheckCircle size={13} /> Approve
            </Button>
            <Button variant="danger" size="sm" onClick={() => rejectPost(post.id)}>
              <XCircle size={13} /> Reject
            </Button>
          </>
        )}
        {fields.Status === 'Approved' && (
          <Button variant="primary" size="sm" onClick={() => markPosted(post.id)}>
            <Send size={13} /> Mark as Posted
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={handleCopy}>
          {copied ? (
            <>
              <Check size={13} /> Copied
            </>
          ) : (
            <>
              <Copy size={13} /> Copy
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
