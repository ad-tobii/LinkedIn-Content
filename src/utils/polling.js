import { getJob } from '../services/airtable'

const POLL_INTERVAL = 3000
const MAX_POLLS = 30 // 90 seconds

export function pollUntilComplete(jobId, onComplete, onError) {
  let count = 0

  const timer = setInterval(async () => {
    count++
    if (count > MAX_POLLS) {
      clearInterval(timer)
      onError(new Error('Failed to complete — the job is taking too long. Please try again.'))
      return
    }
    try {
      const job = await getJob(jobId)
      if (!job) return
      if (job.fields.Status === 'Complete') {
        clearInterval(timer)
        onComplete(job)
      } else if (job.fields.Status === 'Failed') {
        clearInterval(timer)
        onError(new Error(job.fields.Result || 'Job failed'))
      }
    } catch {
      // continue polling on transient errors
    }
  }, POLL_INTERVAL)

  return () => clearInterval(timer)
}
