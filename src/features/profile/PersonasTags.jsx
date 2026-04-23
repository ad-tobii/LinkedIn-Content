import { Badge } from '../../components/ui/Badge'

const COLORS = ['blue', 'teal', 'purple', 'green', 'yellow']

export function PersonasTags({ personas }) {
  if (!personas) return null
  const tags = personas
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="font-display font-semibold text-primary mb-3">Target Personas</h3>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag, i) => (
          <Badge key={tag} variant={COLORS[i % COLORS.length]}>
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  )
}
