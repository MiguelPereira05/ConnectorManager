import { useEffect, useState } from 'react'
import './App.css'
import Header from './components/Header.jsx'
import LoginModal from './components/LoginModal.jsx'
import API_BASE_URL from './config/api.js'

const emptyForm = {
  name: '',
  type: '',
  description: '',
  status: 'active',
  stock: 0,
  tags: []
}

const normalizeTags = (tags) => {
  if (Array.isArray(tags)) {
    return tags
      .map((tag) => `${tag}`.trim())
      .filter(Boolean)
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)
  }

  return []
}

const normalizeConnector = (connector) => ({
  ...connector,
  stock: Number.parseInt(connector.stock, 10) || 0,
  tags: normalizeTags(connector.tags)
})

function App() {
  const [connectors, setConnectors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [authToken, setAuthToken] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [tagsInput, setTagsInput] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [showConnectorForm, setShowConnectorForm] = useState(false)
  const [selectedTags, setSelectedTags] = useState([])
  const [tagSearch, setTagSearch] = useState('')

  const isLoggedIn = Boolean(authToken)

  const fetchConnectors = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/connectors`)
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to load connectors')
        return
      }

      setConnectors(data.map(normalizeConnector))
    } catch {
      setError('Cannot reach backend server')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConnectors()
  }, [])

  useEffect(() => {
    setSelectedTags((current) => current.filter((selectedTag) => (
      connectors.some((connector) => connector.tags.includes(selectedTag))
    )))
  }, [connectors])

  const handleAuthClick = async () => {
    if (!isLoggedIn) {
      setShowLoginModal(true)
      return
    }

    try {
      await fetch(`${API_BASE_URL}/admin/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      })
    } finally {
      setAuthToken('')
      setEditingId(null)
      setForm(emptyForm)
    }
  }

  const handleCreateConnector = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      ...form,
      tags: normalizeTags(tagsInput)
    }

    const response = await fetch(`${API_BASE_URL}/connectors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify(payload)
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.error || 'Failed to create connector')
      return
    }

    const normalizedCreatedConnector = normalizeConnector({
      ...data,
      tags: data.tags ?? payload.tags
    })

    setConnectors((current) => [...current, normalizedCreatedConnector])
    setForm(emptyForm)
    setTagsInput('')
    setShowConnectorForm(false)
  }

  const handleEditConnector = async (event) => {
    event.preventDefault()
    setError('')

    const payload = {
      ...form,
      tags: normalizeTags(tagsInput)
    }

    const response = await fetch(`${API_BASE_URL}/connectors/${editingId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify(payload)
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.error || 'Failed to update connector')
      return
    }

    const normalizedUpdatedConnector = normalizeConnector({
      ...data,
      stock: data.stock ?? form.stock,
      tags: data.tags ?? payload.tags
    })

    setConnectors((current) => current.map((connector) => (
      connector.id === editingId ? normalizedUpdatedConnector : connector
    )))
    setEditingId(null)
    setForm(emptyForm)
    setTagsInput('')
    setShowConnectorForm(false)
  }

  const handleDeleteConnector = async (id) => {
    setError('')
    const response = await fetch(`${API_BASE_URL}/connectors/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    })

    if (!response.ok) {
      const data = await response.json()
      setError(data.error || 'Failed to delete connector')
      return
    }

    setConnectors((current) => current.filter((connector) => connector.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setForm(emptyForm)
    }
  }

  const handleUseConnector = async (id, currentStock) => {
    if (currentStock <= 0) {
      return
    }

    setError('')

    const response = await fetch(`${API_BASE_URL}/connectors/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`
      },
      body: JSON.stringify({ stock: currentStock - 1 })
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.error || 'Failed to use connector')
      return
    }

    const currentConnector = connectors.find((connector) => connector.id === id)

    const normalizedUpdatedConnector = normalizeConnector({
      ...data,
      stock: data.stock ?? (currentStock - 1),
      tags: data.tags ?? currentConnector?.tags ?? []
    })

    setConnectors((current) => current.map((connector) => (
      connector.id === id ? normalizedUpdatedConnector : connector
    )))

    if (editingId === id) {
      setForm((current) => ({
        ...current,
        stock: normalizedUpdatedConnector.stock
      }))
    }
  }

  const startEditing = (connector) => {
    setEditingId(connector.id)
    setShowConnectorForm(true)
    setTagsInput(normalizeTags(connector.tags).join(', '))
    setForm({
      name: connector.name,
      type: connector.type,
      description: connector.description,
      status: connector.status,
      stock: connector.stock || 0,
      tags: normalizeTags(connector.tags)
    })
  }

  const toggleTagFilter = (tag) => {
    setSelectedTags((current) => (
      current.includes(tag)
        ? current.filter((currentTag) => currentTag !== tag)
        : [...current, tag]
    ))
  }

  const submitHandler = editingId ? handleEditConnector : handleCreateConnector
  const availableTags = [...new Set(connectors.flatMap((connector) => connector.tags))].sort((a, b) => a.localeCompare(b))
  const normalizedTagSearch = tagSearch.trim().toLowerCase()
  const filteredConnectors = connectors.filter((connector) => {
    const matchesSelectedTags = selectedTags.length === 0 || selectedTags.every((selectedTag) => connector.tags.includes(selectedTag))
    const matchesTagSearch = !normalizedTagSearch || connector.tags.some((tag) => tag.toLowerCase().includes(normalizedTagSearch))

    return matchesSelectedTags && matchesTagSearch
  })

  return (
    <div className="min-h-screen bg-slate-50">
      <Header isLoggedIn={isLoggedIn} onAuthClick={handleAuthClick} />

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {!isLoggedIn && (
          <div className="bg-white border border-slate-200 rounded-lg p-4">
            <p className="text-slate-700">Read-only mode: sign in as admin to add, edit, or remove connectors.</p>
          </div>
        )}

        {isLoggedIn && showConnectorForm && (
          <section className="bg-white border border-slate-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">{editingId ? 'Edit Connector' : 'Add Connector'}</h2>
            <form onSubmit={submitHandler} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="border border-slate-300 rounded-md px-3 py-2"
                placeholder="Name"
                required
              />
              <input
                type="text"
                value={form.type}
                onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                className="border border-slate-300 rounded-md px-3 py-2"
                placeholder="Type"
                required
              />
              <input
                type="text"
                value={form.status}
                onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                className="border border-slate-300 rounded-md px-3 py-2"
                placeholder="Status"
              />
              <input
                type="number"
                value={form.stock}
                onChange={(event) => setForm((current) => ({ ...current, stock: parseInt(event.target.value) || 0 }))}
                className="border border-slate-300 rounded-md px-3 py-2"
                placeholder="Stock"
                min="0"
              />
              <input
                type="text"
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                className="border border-slate-300 rounded-md px-3 py-2"
                placeholder="Description"
              />
              <input
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                className="border border-slate-300 rounded-md px-3 py-2 md:col-span-2"
                placeholder="Tags (comma separated)"
              />
              <div className="md:col-span-2 flex gap-3">
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition">
                  {editingId ? 'Save Changes' : 'Add Connector'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm(emptyForm)
                    setTagsInput('')
                    setShowConnectorForm(false)
                  }}
                  className="border border-slate-300 px-4 py-2 rounded-md hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Connectors</h2>
            <div className="flex gap-2">
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null)
                    setForm(emptyForm)
                    setTagsInput('')
                    setShowConnectorForm(true)
                  }}
                  className="bg-blue-600 text-white px-3 py-1.5 rounded-md hover:bg-blue-700 transition"
                >
                  Add Connector
                </button>
              )}
              <button
                type="button"
                onClick={fetchConnectors}
                className="border border-slate-300 px-3 py-1.5 rounded-md hover:bg-slate-100 transition"
              >
                Refresh
              </button>
            </div>
          </div>

          <div className="mb-4">
            <p className="text-sm text-slate-700 mb-2">Filter by tags:</p>
            <input
              type="text"
              value={tagSearch}
              onChange={(event) => setTagSearch(event.target.value)}
              className="w-full border border-slate-300 rounded-md px-3 py-2 mb-3"
              placeholder="Search connectors by tag"
            />
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => {
                const isSelected = selectedTags.includes(tag)

                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTagFilter(tag)}
                    className={`px-3 py-1 rounded-full text-sm border transition ${isSelected ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                  >
                    {tag}
                  </button>
                )
              })}
              {selectedTags.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedTags([])}
                  className="px-3 py-1 rounded-full text-sm border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
                >
                  Clear
                </button>
              )}
              {tagSearch && (
                <button
                  type="button"
                  onClick={() => setTagSearch('')}
                  className="px-3 py-1 rounded-full text-sm border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>

          {loading && <p>Loading connectors...</p>}
          {!loading && connectors.length === 0 && <p>No connectors found.</p>}
          {!loading && connectors.length > 0 && filteredConnectors.length === 0 && <p>No connectors match selected tags.</p>}

          {!loading && filteredConnectors.length > 0 && (
            <ul className="space-y-3">
              {filteredConnectors.map((connector) => (
                <li key={connector.id} className="border border-slate-200 rounded-md p-4">
                  <div className="flex justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-lg">{connector.name}</h3>
                      <p className="text-sm text-slate-600">Type: {connector.type}</p>
                      <p className="text-sm text-slate-600">Status: {connector.status}</p>
                      <p className="text-sm text-slate-600">Stock: {connector.stock || 0}</p>
                      <p className="text-sm text-slate-600">Tags: {connector.tags.length > 0 ? connector.tags.join(', ') : 'No tags'}</p>
                      {connector.description && <p className="text-sm mt-2">{connector.description}</p>}
                    </div>

                    {isLoggedIn && (
                      <div className="flex gap-2 h-fit">
                        <button
                          type="button"
                          onClick={() => handleUseConnector(connector.id, connector.stock || 0)}
                          disabled={(connector.stock || 0) <= 0}
                          className="bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700 transition disabled:bg-emerald-300 disabled:cursor-not-allowed"
                        >
                          Use
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditing(connector)}
                          className="border border-slate-300 px-3 py-1.5 rounded-md hover:bg-slate-100 transition"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConnector(connector.id)}
                          className="bg-red-600 text-white px-3 py-1.5 rounded-md hover:bg-red-700 transition"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
        </section>
      </main>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={(token) => {
          setAuthToken(token)
          setShowLoginModal(false)
        }}
      />
    </div>
  )
}

export default App
