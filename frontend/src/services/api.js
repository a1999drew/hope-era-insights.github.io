import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
})

// Normalizes axios/network errors into a plain message the UI can show directly.
export function extractErrorMessage(error) {
  if (error?.response?.data?.detail) return error.response.data.detail
  if (error?.message === 'Network Error') {
    return `Can't reach the API at ${API_BASE_URL}. Is the backend running?`
  }
  return error?.message || 'Something went wrong.'
}

export async function uploadDataset(file, onProgress) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100))
    },
  })
  return data
}

export async function uploadSampleDataset() {
  const { data } = await api.post('/api/upload/sample')
  return data
}

export async function fetchDataset(datasetId) {
  const { data } = await api.get(`/api/datasets/${datasetId}`)
  return data
}

export async function fetchRecentDatasets() {
  const { data } = await api.get('/api/datasets/recent')
  return data
}

export async function deleteDataset(datasetId) {
  const { data } = await api.delete(`/api/datasets/${datasetId}`)
  return data
}

export async function fetchKPIs(datasetId) {
  const { data } = await api.get(`/api/analytics/${datasetId}/kpis`)
  return data
}

export async function fetchChart(datasetId, chart) {
  const { data } = await api.get(`/api/analytics/${datasetId}/charts/${chart}`)
  return data
}

export async function fetchInsights(datasetId) {
  const { data } = await api.get(`/api/analytics/${datasetId}/insights`)
  return data
}

export async function fetchForecast(datasetId, { metric = 'revenue', horizon = 6 } = {}) {
  const { data } = await api.get(`/api/forecast/${datasetId}`, { params: { metric, horizon } })
  return data
}

export function reportDownloadUrl(datasetId, kind) {
  return `${API_BASE_URL}/api/reports/${datasetId}/${kind}`
}

export async function downloadReport(datasetId, kind, filenameFallback) {
  const response = await api.get(`/api/reports/${datasetId}/${kind}`, { responseType: 'blob' })
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  const disposition = response.headers['content-disposition'] || ''
  const match = disposition.match(/filename="?([^"]+)"?/)
  link.download = match ? match[1] : filenameFallback
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}
