'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

type Note = {
  id: string
  user_id: string
  title: string | null
  content: string | null
  created_at: string
}

export default function NotesPage() {
  const router = useRouter()

  const [email, setEmail] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [notesLoading, setNotesLoading] = useState(false)

  const [notes, setNotes] = useState<Note[]>([])

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const [message, setMessage] = useState<string | null>(null)

  const loadNotes = async () => {
    setNotesLoading(true)
    setMessage(null)

    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false })

    setNotesLoading(false)

    if (error) return setMessage(error.message)

    setNotes((data ?? []) as Note[])
  }

  useEffect(() => {
    const init = async () => {
      const { data, error } = await supabase.auth.getUser()

      if (error || !data.user) {
        router.push('/login')
        return
      }

      setEmail(data.user.email ?? null)
      setUserId(data.user.id)
      setLoading(false)

      await loadNotes()
    }

    init()
  }, [router])

  const createNote = async () => {
    if (!userId) return
    setMessage(null)

    const { error } = await supabase.from('notes').insert({
      user_id: userId,
      title: title || null,
      content: content || null,
    })

    if (error) return setMessage(error.message)

    setTitle('')
    setContent('')
    await loadNotes()
  }

  const deleteNote = async (id: string) => {
    setMessage(null)

    const { error } = await supabase.from('notes').delete().eq('id', id)

    if (error) return setMessage(error.message)

    await loadNotes()
  }

  const logout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <main className="p-6">Loading...</main>

  return (
    <main className="p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Notes</h1>
            <p className="text-sm text-gray-600 mt-1">Logged in as: {email}</p>
          </div>
          <button
            onClick={logout}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Logout
          </button>
        </header>

        {message && (
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
            {message}
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">New note</h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Title
              </label>
              <input
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Content
              </label>
              <textarea
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 min-h-[120px]"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write something..."
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                onClick={createNote}
                disabled={!content.trim()}
                className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create note
              </button>

              <button
                onClick={loadNotes}
                disabled={notesLoading}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {notesLoading ? 'Loading...' : 'Refresh'}
              </button>
            </div>
          </div>
        </section>

        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your notes</h2>
            <span className="text-sm text-gray-600">{notes.length} total</span>
          </div>

          {notes.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600">No notes yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {notes.map((n) => (
                <li
                  key={n.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{n.title || '(no title)'}</h3>
                      <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
                        {n.content}
                      </p>
                      <p className="mt-3 text-xs text-gray-500">
                        {new Date(n.created_at).toLocaleString()}
                      </p>
                    </div>

                    <button
                      onClick={() => deleteNote(n.id)}
                      className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium hover:bg-gray-50"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
