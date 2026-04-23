import { motion } from 'framer-motion'
import { FileText, Heart, MessageSquare, Share2 } from 'lucide-react'

function KPICard({ label, value, icon: Icon, colorClass, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 + index * 0.07 }}
      className="bg-card border border-border rounded-xl p-5 flex items-center gap-4"
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
        <Icon size={17} />
      </div>
      <div>
        <p className="text-muted text-xs font-medium">{label}</p>
        <p className="font-display font-bold text-2xl text-primary mt-0.5 leading-none">{value}</p>
      </div>
    </motion.div>
  )
}

export function KPICards({ posts }) {
  const total = posts.length
  const avgLikes = total
    ? Math.round(posts.reduce((a, p) => a + (p.fields['Num Likes'] || 0), 0) / total)
    : 0
  const avgComments = total
    ? Math.round(posts.reduce((a, p) => a + (p.fields['Num Comments'] || 0), 0) / total)
    : 0
  const avgShares = total
    ? Math.round(posts.reduce((a, p) => a + (p.fields['Num Shares'] || 0), 0) / total)
    : 0

  const cards = [
    { label: 'Total Posts', value: total, icon: FileText, colorClass: 'bg-accent-blue/10 text-accent-blue' },
    { label: 'Avg Likes', value: avgLikes, icon: Heart, colorClass: 'bg-pink-500/10 text-pink-400' },
    { label: 'Avg Comments', value: avgComments, icon: MessageSquare, colorClass: 'bg-accent-teal/10 text-accent-teal' },
    { label: 'Avg Shares', value: avgShares, icon: Share2, colorClass: 'bg-purple-500/10 text-purple-400' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c, i) => (
        <KPICard key={c.label} {...c} index={i} />
      ))}
    </div>
  )
}
