import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Users } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { EngagerCard } from '../features/audience/EngagerCard'
import { useClientStore } from '../features/clients/store'

export function AudiencePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const selectedClient = useClientStore((s) => s.selectedClient)
  const engagers = useClientStore((s) => s.engagers)
  const posts = useClientStore((s) => s.posts)
  const loading = useClientStore((s) => s.loading)
  const fetchClientData = useClientStore((s) => s.fetchClientData)

  useEffect(() => {
    if (!selectedClient || selectedClient.id !== id) {
      fetchClientData(id)
    }
  }, [id, fetchClientData, selectedClient])

  // Build post text lookup
  const postTextMap = {}
  posts.forEach((p) => {
    const text = p.fields['Post Text']
    postTextMap[p.id] = text ? text.slice(0, 80) + (text.length > 80 ? '…' : '') : 'Post'
  })

  // Group engagers by Full Name
  const engagerMap = {}
  engagers.forEach((e) => {
    const name = e.fields['Full Name']
    if (!engagerMap[name]) {
      engagerMap[name] = {
        name,
        headline: e.fields.Headline || '',
        linkedinURL: e.fields['LinkedIn URL'] || '',
        interactions: [],
      }
    }
    const postId = e.fields.Post?.[0]
    engagerMap[name].interactions.push({
      reactionType: e.fields['Reaction Type'] || 'Like',
      postText: postTextMap[postId] || 'Interacted with a post',
    })
  })

  const grouped = Object.values(engagerMap).sort(
    (a, b) => b.interactions.length - a.interactions.length
  )

  const isLoading = loading.engagers || loading.client

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-surface/60 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-3.5 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/client/${id}`)}>
            <ArrowLeft size={14} /> Profile
          </Button>
          <div className="flex items-center gap-2">
            <Users size={14} className="text-accent-blue" />
            <span className="font-display font-semibold text-primary text-sm">Audience</span>
            {selectedClient && (
              <span className="text-muted text-sm">— {selectedClient.fields.Name}</span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h2 className="font-display font-bold text-2xl text-primary">Engagers</h2>
          <p className="text-muted text-sm mt-1">
            {grouped.length} unique engager{grouped.length !== 1 ? 's' : ''} across{' '}
            {posts.length} post{posts.length !== 1 ? 's' : ''}
          </p>
        </motion.div>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : grouped.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted text-sm">No engager data found for this client.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {grouped.map((engager, i) => (
              <motion.div
                key={engager.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.025, duration: 0.3 }}
              >
                <EngagerCard
                  name={engager.name}
                  headline={engager.headline}
                  linkedinURL={engager.linkedinURL}
                  interactions={engager.interactions}
                />
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
