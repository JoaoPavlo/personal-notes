'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function HomePage() {
  const [loggedIn, setLoggedIn] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser()
      setLoggedIn(!!data.user)
    }

    load()

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      load()
    })

    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  return (
    <section className="mx-auto max-w-5xl px-6 py-12">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">
            Notas pessoais, simples e privadas.
          </h1>
          <p className="mt-4 text-gray-600">
            Guarda ideias, listas e apontamentos num sítio só. Cada utilizador só vê as suas notas
            (segurança com Supabase RLS).
          </p>

          <ul className="mt-6 space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
              Login por email e password
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
              Criar, listar e apagar notas
            </li>
            <li className="flex gap-2">
              <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
              Dados isolados por utilizador (RLS)
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            {loggedIn ? (
              <Link
                href="/notes"
                className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800"
              >
                Ir para as notas
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg bg-gray-900 text-white px-4 py-2 text-sm font-medium hover:bg-gray-800"
                >
                  Login
                </Link>
                <Link
                  href="/login"
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
                >
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-700">Exemplo</p>
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-gray-200 p-4">
              <p className="font-semibold">(no title)</p>
              <p className="mt-2 text-sm text-gray-700">
                Comprar: leite, pão, fruta. <br />
                Enviar email ao contabilista.
              </p>
              <p className="mt-3 text-xs text-gray-500">Hoje, 09:15</p>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <p className="font-semibold">Ideia</p>
              <p className="mt-2 text-sm text-gray-700">
                App mínima para notas com login e RLS.
              </p>
              <p className="mt-3 text-xs text-gray-500">Ontem, 18:42</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
