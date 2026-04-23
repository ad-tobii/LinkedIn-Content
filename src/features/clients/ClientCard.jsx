import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Building2, ChevronRight } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'

export function ClientCard({ client, index }) {
  const navigate = useNavigate()
  const { fields } = client

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => navigate(`/client/${client.id}`)}
      className="bg-card border border-border rounded-2xl overflow-hidden cursor-pointer group hover:border-accent-blue/40 hover:shadow-xl hover:shadow-accent-blue/5 transition-all duration-300"
    >
      {/* Background strip */}
      <div className="h-20 relative overflow-hidden">
        {fields['Background Image'] ? (
          <img
            src={fields['Background Image']}
            alt=""
            className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity duration-500 scale-105 group-hover:scale-100"
            style={{ transition: 'transform 0.5s ease, opacity 0.3s ease' }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-accent-blue/20 to-accent-teal/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
      </div>

      {/* Profile */}
      <div className="px-5 pb-5 -mt-7 relative">
        <div className="w-14 h-14 rounded-xl overflow-hidden border-2 border-card ring-2 ring-accent-blue/25 mb-3 shadow-lg group-hover:ring-accent-blue/50 transition-all duration-300">
          {fields['Profile Picture'] ? (
            <img
              src={fields['Profile Picture']}
              alt={fields.Name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-accent-blue/20 flex items-center justify-center font-display font-bold text-accent-blue text-xl">
              {fields.Name?.[0]}
            </div>
          )}
        </div>

        <h3 className="font-display font-semibold text-primary text-base leading-tight">
          {fields.Name}
        </h3>
        <p className="text-muted text-xs mt-0.5 leading-snug">{fields.Role}</p>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1.5">
            <Building2 size={11} className="text-muted" />
            <Badge variant="default">{fields.Industry}</Badge>
          </div>
          <ChevronRight
            size={14}
            className="text-muted group-hover:text-accent-blue group-hover:translate-x-0.5 transition-all duration-200"
          />
        </div>
      </div>
    </motion.div>
  )
}
