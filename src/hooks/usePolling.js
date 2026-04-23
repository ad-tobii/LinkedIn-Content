import { useEffect, useRef } from 'react'
import { pollUntilComplete } from '../utils/polling'

export function usePolling(jobId, onComplete, onError) {
  const onCompleteRef = useRef(onComplete)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onCompleteRef.current = onComplete
  })
  useEffect(() => {
    onErrorRef.current = onError
  })

  useEffect(() => {
    if (!jobId) return
    const stop = pollUntilComplete(
      jobId,
      (job) => onCompleteRef.current?.(job),
      (err) => onErrorRef.current?.(err)
    )
    return stop
  }, [jobId])
}
