import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Badge } from '../../components/ui/Badge'

const AVATAR_COLORS = ['#4F8EF7', '#00C9A7', '#A855F7', '#F472B6', '#FB923C', '#FACC15', '#34D399']

function getAvatarColor(name) {
  let hash = 0
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const REACTION_VARIANTS = {
  Like: 'blue',
  Love: 'red',
  Empathy: 'teal',
  Celebrate: 'yellow',
  Insightful: 'purple',
  Funny: 'green',
}

export function EngagerCard({ name, headline, linkedinURL, interactions }) {
  const [open, setOpen] = useState(false)
  const color = getAvatarColor(name)

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden hover:border-border/80 transition-colors">
      <div
        className="flex items-center gap-4 p-4 cursor-pointer hover:bg-surface/40 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center font-display font-bold text-background text-sm flex-shrink-0 shadow-sm"
          style={{ backgroundColor: color }}
        >
          {name[0]?.toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-medium text-primary text-sm">{name}</p>
          <p className="text-xs text-muted truncate mt-0.5">{headline}</p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs font-display font-semibold text-accent-blue bg-accent-blue/10 px-2.5 py-1 rounded-lg">
            {interactions.length}×
          </span>
          {open ? (
            <ChevronUp size={13} className="text-muted" />
          ) : (
            <ChevronDown size={13} className="text-muted" />
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-3 border-t border-border space-y-2.5">
              {linkedinURL && (
                <a
                  href={linkedinURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-accent-blue hover:underline mb-1"
                >
                  <ExternalLink size={11} />
                  View LinkedIn Profile
                </a>
              )}
              {interactions.map((item, i) => (
                <div key={i} className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted/70 leading-relaxed flex-1 min-w-0">
                    {item.postText || 'Interacted with a post'}
                  </p>
                  <Badge variant={REACTION_VARIANTS[item.reactionType] || 'default'} className="flex-shrink-0">
                    {item.reactionType}
                  </Badge>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
