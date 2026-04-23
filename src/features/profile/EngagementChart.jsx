import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-surface border border-border rounded-xl p-3 shadow-2xl max-w-[240px]">
      <p className="text-xs text-muted mb-1">{d.date}</p>
      <p className="font-display font-bold text-accent-blue text-xl leading-none">{d.score}</p>
      <p className="text-xs text-muted mt-0.5">Engagement Score</p>
      {d.text && (
        <p className="text-xs text-muted/60 mt-2 leading-relaxed border-t border-border pt-2">
          {d.text.slice(0, 80)}...
        </p>
      )}
    </div>
  )
}

export function EngagementChart({ posts }) {
  const sorted = posts
    .filter((p) => p.fields['Posted Date'])
    .sort((a, b) => new Date(a.fields['Posted Date']) - new Date(b.fields['Posted Date']))

  const dateMap = {}
  sorted.forEach((p) => {
    const key = new Date(p.fields['Posted Date']).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
    if (!dateMap[key]) dateMap[key] = { date: key, score: 0, text: p.fields['Post Text'] }
    dateMap[key].score += p.fields['Engagement Score'] || 0
  })
  const data = Object.values(dateMap)

  if (data.length === 0) return null

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="font-display font-semibold text-primary mb-5">Engagement Over Time</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barCategoryGap="35%" margin={{ top: 4, right: 4, left: 10, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#1C2333" strokeDasharray="0" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7799', fontSize: 11, fontFamily: 'DM Sans' }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#6B7799', fontSize: 11, fontFamily: 'DM Sans' }}
            width={36}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(79,142,247,0.04)' }} />
          <Bar dataKey="score" fill="#4F8EF7" fillOpacity={0.85} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
