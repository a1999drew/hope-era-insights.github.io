import { createContext, useContext, useEffect, useState } from 'react'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [datasetId, setDatasetIdState] = useState(() => localStorage.getItem('hei-dataset-id'))
  const [datasetSummary, setDatasetSummary] = useState(null)

  const setDatasetId = (id, summary = null) => {
    setDatasetIdState(id)
    setDatasetSummary(summary)
    if (id) {
      localStorage.setItem('hei-dataset-id', id)
    } else {
      localStorage.removeItem('hei-dataset-id')
    }
  }

  useEffect(() => {
    // Keep multiple tabs in sync with whichever dataset was uploaded most recently.
    const onStorage = (e) => {
      if (e.key === 'hei-dataset-id') setDatasetIdState(e.newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <DataContext.Provider value={{ datasetId, datasetSummary, setDatasetId }}>
      {children}
    </DataContext.Provider>
  )
}

export function useDataset() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useDataset must be used within DataProvider')
  return ctx
}
