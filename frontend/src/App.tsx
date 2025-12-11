import React, { useEffect, useState } from 'react'

type Tag = { id: string; name: string }
type Note = {
  id: string
  title: string
  content: string
  archived: boolean
  createdAt: string
  updatedAt: string
  tags?: Tag[]
}

const API = {
  base: 'http://localhost:3000',
  async getTags() {
    const r = await fetch(`${this.base}/tags`)
    return r.json()
  },
  async createTag(name: string) {
    const r = await fetch(`${this.base}/tags`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    })
    return r.json()
  },
  async getActiveNotes(tagId?: string) {
    const url = new URL(`${this.base}/notes`)
    if (tagId) url.searchParams.set('tagId', tagId)
    const r = await fetch(url.toString())
    return r.json()
  },
  async createNote(payload: { title: string; content: string; tags?: string[] }) {
    const r = await fetch(`${this.base}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return r.json()
  },
  async updateNote(id: string, payload: any) {
    const r = await fetch(`${this.base}/notes/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    return r.json()
  },
  async archive(id: string) {
    const r = await fetch(`${this.base}/notes/${id}/archive`, { method: 'PATCH' })
    return r.json()
  },
  async unarchive(id: string) {
    const r = await fetch(`${this.base}/notes/${id}/unarchive`, { method: 'PATCH' })
    return r.json()
  },
  async deleteNote(id: string) {
    const r = await fetch(`${this.base}/notes/${id}`, { method: 'DELETE' })
    return r
  },
}

export default function App(): JSX.Element {
  const [tags, setTags] = useState<Tag[]>([])
  const [selectedTag, setSelectedTag] = useState<string | undefined>(undefined)
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(false)

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [noteTags, setNoteTags] = useState<string[]>([])

  const [editing, setEditing] = useState<Note | null>(null)

  async function loadTags() {
    const t = await API.getTags()
    setTags(t)
  }

  async function loadNotes(tagId?: string) {
    setLoading(true)
    const n = await API.getActiveNotes(tagId)
    setNotes(n)
    setLoading(false)
  }

  useEffect(() => {
    loadTags()
    loadNotes(selectedTag)
  }, [selectedTag])

  async function handleCreateTag() {
    const name = prompt('Nombre del tag')?.trim()
    if (!name) return
    await API.createTag(name)
    await loadTags()
  }

  function toggleTagOnNote(id: string) {
    setNoteTags((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  async function handleCreateOrUpdate(e?: React.FormEvent) {
    e?.preventDefault()
    if (editing) {
      await API.updateNote(editing.id, {
        title,
        content,
        tags: noteTags,
      })
      setEditing(null)
    } else {
      await API.createNote({ title, content, tags: noteTags })
    }

    setTitle('')
    setContent('')
    setNoteTags([])
    loadNotes(selectedTag)
  }

  function startEdit(note: Note) {
    setEditing(note)
    setTitle(note.title)
    setContent(note.content)
    setNoteTags(note.tags?.map((t) => t.id) ?? [])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleArchive(note: Note) {
    if (note.archived) await API.unarchive(note.id)
    else await API.archive(note.id)
    loadNotes(selectedTag)
  }

  async function handleDelete(note: Note) {
    if (!confirm('Eliminar nota?')) return
    await API.deleteNote(note.id)
    loadNotes(selectedTag)
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Notes App</h1>
        <div className="flex items-center gap-3">
          <select
            className="border rounded p-2"
            value={selectedTag ?? ''}
            onChange={(e) => setSelectedTag(e.target.value || undefined)}
          >
            <option value="">All tags</option>
            {tags.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleCreateTag}
            className="bg-blue-600 text-white px-3 py-2 rounded"
          >
            + Tag
          </button>
        </div>
      </header>

      <form onSubmit={handleCreateOrUpdate} className="mb-6 bg-white p-4 rounded shadow">
        <div className="mb-2">
          <input
            className="w-full border p-2 rounded"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-2">
          <textarea
            className="w-full border p-2 rounded h-28"
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
        <div className="mb-3 flex gap-2 flex-wrap">
          {tags.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => toggleTagOnNote(t.id)}
              className={`px-2 py-1 rounded border ${noteTags.includes(t.id) ? 'bg-blue-100' : ''}`}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button className="bg-green-600 text-white px-4 py-2 rounded" type="submit">
            {editing ? 'Update' : 'Create'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setTitle('')
                setContent('')
                setNoteTags([])
              }}
              className="px-4 py-2 border rounded"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <section className="space-y-3">
        {loading ? (
          <div>Loading...</div>
        ) : notes.length === 0 ? (
          <div className="text-center text-gray-500">No notes</div>
        ) : (
          notes.map((note) => (
            <article className="bg-white p-4 rounded shadow flex justify-between" key={note.id}>
              <div>
                <h3 className="font-semibold">{note.title}</h3>
                <p className="text-sm text-gray-700 mt-1">{note.content}</p>
                <div className="mt-2 flex gap-2 flex-wrap">
                  {note.tags?.map((t) => (
                    <span key={t.id} className="text-xs px-2 py-1 bg-gray-100 rounded">{t.name}</span>
                  ))}
                </div>
                <div className="text-xs text-gray-400 mt-2">{new Date(note.createdAt).toLocaleString()}</div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(note)}
                    className="px-2 py-1 border rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleArchive(note)}
                    className={`px-2 py-1 rounded ${note.archived ? 'bg-yellow-200' : 'bg-gray-200'}`}
                  >
                    {note.archived ? 'Unarchive' : 'Archive'}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleDelete(note)} className="px-2 py-1 text-red-600">
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  )
}