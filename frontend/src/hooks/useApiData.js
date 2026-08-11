import { useCallback, useEffect, useRef, useState } from 'react'
import { extractErrorMessage } from '../services/api'

/**
 * Runs `fetchFn` whenever `deps` change, tracking loading/error/data.
 * `fetchFn` receives an AbortSignal-less convention: it should just
 * return a promise. Stale responses (from a fetchFn call superseded
 * by a newer one) are dropped rather than applied.
 */
export function useApiData(fetchFn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const requestId = useRef(0)

  const load = useCallback(() => {
    const thisRequest = ++requestId.current
    setLoading(true)
    setError(null)
    fetchFn()
      .then((result) => {
        if (requestId.current === thisRequest) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (requestId.current === thisRequest) {
          setError(extractErrorMessage(err))
          setLoading(false)
        }
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, reload: load }
}
