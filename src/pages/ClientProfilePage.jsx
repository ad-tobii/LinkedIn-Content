import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, RefreshCw, Users, Sparkles, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Spinner } from '../components/ui/Spinner'
import { JobOverlay } from '../components/ui/JobOverlay'
import { KPICards } from '../features/profile/KPICards'
import { EngagementChart } from '../features/profile/EngagementChart'
import { PersonasTags } from '../features/profile/PersonasTags'
import { GeneratedPostCard } from '../features/profile/GeneratedPostCard'
import { PostDetailPanel } from '../features/profile/PostDetailPanel'
import { GeneratePostModal } from '../features/generate/GeneratePostModal'
import { useClientStore } from '../features/clients/store'
import { triggerUpdate } from '../services/n8n'
import { usePolling } from '../hooks/usePolling'

const TABS = ['Drafts', 'Approved', 'Posted']
const TAB_STATUS = { Drafts: 'Draft', Approved: 'Approved', Posted: 'Posted' }

const AVATAR_COLORS = ['#4F8EF7', '#00C9A7', '#A855F7', '#F472B6', '#FB923C']
function getAvatarColor(name) {
  let hash = 0
  for (const c of name) hash = c.charCodeAt(0) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export function ClientProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('Drafts')
  const [showModal, setShowModal] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)
  const [postPanelOpen, setPostPanelOpen] = useState(false)
  const [updateJobId, setUpdateJobId] = useState(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [overlayStatus, setOverlayStatus] = useState('loading')
  const [overlayError, setOverlayError] = useState('')

  const selectedClient = useClientStore((s) => s.selectedClient)
  const posts = useClientStore((s) => s.posts)
  const engagers = useClientStore((s) => s.engagers)
  const generatedPosts = useClientStore((s) => s.generatedPosts)
  const loading = useClientStore((s) => s.loading)
  const error = useClientStore((s) => s.error)
  const fetchClientData = useClientStore((s) => s.fetchClientData)
  const fetchGeneratedPosts = useClientStore((s) => s.fetchGeneratedPosts)

  useEffect(() => {
    fetchClientData(id)
  }, [id, fetchClientData])

  usePolling(
    isUpdating ? updateJobId : null,
    () => {
      setOverlayStatus('success')
    },
    (err) => {
      const isTimeout = err.message.includes('taking too long')
      setOverlayStatus(isTimeout ? 'timeout' : 'failed')
      setOverlayError(err.message)
      setIsUpdating(false)
    }
  )

  async function handleUpdate() {
    const newJobId = crypto.randomUUID()
    setIsUpdating(true)
    setOverlayStatus('loading')
    setOverlayError('')
    setOverlayOpen(true)
    try {
      await triggerUpdate({ clientID: id, jobID: newJobId })
      setUpdateJobId(newJobId) // begin polling only after 200 response
    } catch {
      setIsUpdating(false)
      setOverlayStatus('failed')
      setOverlayError('Failed to reach the webhook. Check your N8N configuration.')
    }
  }

  function handleOverlayClose() {
    const wasSuccess = overlayStatus === 'success'
    setOverlayOpen(false)
    setOverlayStatus('loading')
    setIsUpdating(false)
    setUpdateJobId(null)
    if (wasSuccess) {
      fetchClientData(id)
    }
  }

  function handleOpenPost(post) {
    setSelectedPost(post)
    setPostPanelOpen(true)
  }

  function handlePostCreated(post) {
    setSelectedPost(post)
    setPostPanelOpen(true)
    fetchGeneratedPosts(id)
  }

  // Build aggregated engager map for the preview
  const engagerMap = {}
  engagers.forEach((e) => {
    const name = e.fields['Full Name']
    if (!engagerMap[name]) {
      engagerMap[name] = {
        name,
        headline: e.fields.Headline,
        color: getAvatarColor(name),
        count: 0,
      }
    }
    engagerMap[name].count++
  })
  const topEngagers = Object.values(engagerMap)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)

  const isPageLoading = loading.client || loading.posts

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !selectedClient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center flex-col gap-4">
        <p className="text-red-400 text-sm">{error || 'Client not found.'}</p>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Back to Dashboard
        </Button>
      </div>
    )
  }

  const { fields } = selectedClient
  const filteredPosts = generatedPosts.filter(
    (p) => p.fields.Status === TAB_STATUS[activeTab]
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky nav */}
      <header className="border-b border-border bg-surface/60 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
            <ArrowLeft size={14} /> Dashboard
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleUpdate}
            disabled={isUpdating}
          >
            <RefreshCw size={13} className={isUpdating ? 'animate-spin' : ''} />
            {isUpdating ? 'Updating…' : 'Update Profile'}
          </Button>
        </div>
      </header>

      {/* Hero background */}
      <div className="relative h-52 overflow-hidden">
        {fields['Background Image'] ? (
          <img
            src={fields['Background Image']}
            alt=""
            className="w-full h-full object-cover opacity-40"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-accent-blue/25 to-accent-teal/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      <div className="max-w-5xl mx-auto px-6">
        {/* Profile card */}
        <div className="relative -mt-14 mb-8 flex items-end gap-5">
          <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-background ring-2 ring-accent-blue/30 shadow-2xl flex-shrink-0">
            {fields['Profile Picture'] ? (
              <img
                src={fields['Profile Picture']}
                alt={fields.Name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-accent-blue/20 flex items-center justify-center font-display font-bold text-accent-blue text-3xl">
                {fields.Name?.[0]}
              </div>
            )}
          </div>
          <div className="pb-1 flex-1 min-w-0">
            <h1 className="font-display font-bold text-3xl text-primary leading-tight">
              {fields.Name}
            </h1>
            <p className="text-muted text-sm mt-0.5">{fields.Role}</p>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge variant="blue">{fields.Industry}</Badge>
              {fields['LinkedIn URL'] && (
                <a
                  href={fields['LinkedIn URL']}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex"
                >
                  <Badge
                    variant="default"
                    className="cursor-pointer hover:border-accent-blue/30 transition-colors inline-flex items-center gap-1"
                  >
                    <ExternalLink size={10} /> LinkedIn
                  </Badge>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* About */}
        {fields['Linkedin About'] && (
          <div className="bg-card border border-border rounded-xl p-5 mb-5">
            <h3 className="font-display font-semibold text-primary text-sm mb-2">About</h3>
            <p className="text-muted text-sm leading-relaxed line-clamp-4">
              {fields['Linkedin About']}
            </p>
          </div>
        )}

        {/* KPIs */}
        <div className="mb-5">
          <KPICards posts={posts} />
        </div>

        {/* Chart */}
        {posts.length > 0 && (
          <div className="mb-5">
            <EngagementChart posts={posts} />
          </div>
        )}

        {/* Personas */}
        {fields.Personas && (
          <div className="mb-5">
            <PersonasTags personas={fields.Personas} />
          </div>
        )}

        {/* Top Engagers preview */}
        <div className="bg-card border border-border rounded-xl p-5 mb-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-primary">Top Engagers</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`/client/${id}/audience`)}
            >
              <Users size={13} /> See All ({Object.keys(engagerMap).length})
            </Button>
          </div>

          {topEngagers.length === 0 ? (
            <p className="text-muted text-sm">No engager data available.</p>
          ) : (
            <div className="space-y-3">
              {topEngagers.map((e) => (
                <div key={e.name} className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-background text-sm flex-shrink-0"
                    style={{ backgroundColor: e.color }}
                  >
                    {e.name[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-primary font-medium">{e.name}</p>
                  </div>
                  <span className="text-xs font-display font-semibold text-accent-blue">
                    {e.count}×
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Generated Posts */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-primary text-lg">Generated Posts</h3>
            <Button variant="primary" size="sm" onClick={() => setShowModal(true)}>
              <Sparkles size={13} /> Generate Post
            </Button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-surface border border-border rounded-lg p-1 w-fit mb-4">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                  activeTab === tab
                    ? 'bg-card text-primary shadow-sm'
                    : 'text-muted hover:text-primary'
                }`}
              >
                {tab}
                <span className="ml-1.5 text-xs opacity-50">
                  ({generatedPosts.filter((p) => p.fields.Status === TAB_STATUS[tab]).length})
                </span>
              </button>
            ))}
          </div>

          {loading.generated ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-12 text-muted text-sm">
              No {activeTab.toLowerCase()} posts yet.
              {activeTab === 'Drafts' && (
                <div className="mt-3">
                  <Button variant="secondary" size="sm" onClick={() => setShowModal(true)}>
                    <Sparkles size={13} /> Generate one
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPosts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <GeneratedPostCard post={post} onOpen={() => handleOpenPost(post)} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <GeneratePostModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        clientId={id}
        onPostCreated={handlePostCreated}
      />

      <PostDetailPanel
        post={selectedPost}
        isOpen={postPanelOpen}
        onClose={() => setPostPanelOpen(false)}
      />

      <JobOverlay
        isOpen={overlayOpen}
        status={overlayStatus}
        errorMessage={overlayError}
        onClose={handleOverlayClose}
      />
    </div>
  )
}
