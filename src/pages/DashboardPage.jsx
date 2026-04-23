import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Brain, RefreshCw } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '../components/ui/Button'
import { Spinner } from '../components/ui/Spinner'
import { ClientCard } from '../features/clients/ClientCard'
import { useClientStore } from '../features/clients/store'

export function DashboardPage() {
  const navigate = useNavigate()
  const clients = useClientStore((s) => s.clients)
  const loading = useClientStore((s) => s.loading.clients)
  const error = useClientStore((s) => s.error)
  const fetchClients = useClientStore((s) => s.fetchClients)

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-surface/60 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-accent-blue/10 border border-accent-blue/20 rounded-xl flex items-center justify-center">
              <Brain size={17} className="text-accent-blue" />
            </div>
            <div>
              <h1 className="font-display font-bold text-primary text-base leading-tight">
                LinkedIn Intelligence
              </h1>
              <p className="text-muted text-xs">Content Agency Dashboard</p>
            </div>
          </div>
          <Button variant="primary" onClick={() => navigate('/add-client')}>
            <Plus size={14} /> Add Client
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h2 className="font-display font-bold text-2xl text-primary">Clients</h2>
            <p className="text-muted text-sm mt-1">
              {clients.length > 0
                ? `${clients.length} active client${clients.length !== 1 ? 's' : ''}`
                : 'No clients added yet'}
            </p>
          </div>
          {clients.length > 0 && (
            <Button variant="ghost" size="sm" onClick={fetchClients}>
              <RefreshCw size={13} /> Refresh
            </Button>
          )}
        </motion.div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Spinner size="lg" />
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="flex items-center justify-center py-24 flex-col gap-4">
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-6 py-4 text-center max-w-sm">
              <p className="text-red-400 text-sm mb-3">{error}</p>
              <Button variant="secondary" size="sm" onClick={fetchClients}>
                Retry
              </Button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && clients.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center justify-center py-24 flex-col gap-4 text-center"
          >
            <div className="w-16 h-16 bg-card rounded-2xl flex items-center justify-center border border-border mb-2">
              <Brain size={28} className="text-muted" />
            </div>
            <p className="font-display font-semibold text-primary">No clients yet</p>
            <p className="text-muted text-sm max-w-xs">
              Add your first client to start generating insights and content.
            </p>
            <Button variant="primary" onClick={() => navigate('/add-client')}>
              <Plus size={14} /> Add First Client
            </Button>
          </motion.div>
        )}

        {/* Grid */}
        {!loading && !error && clients.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {clients.map((client, i) => (
              <ClientCard key={client.id} client={client} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
