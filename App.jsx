import { isConfigured } from './lib/supabase'
import Apply from './Apply'

export default function App() {
  if (!isConfigured) {
    return (
      <main className="mx-auto max-w-lg p-4">
        <p className="err">Site setup shompurno hoy nai (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing). Netlify te Environment variables add koro.</p>
      </main>
    )
  }
  return <Apply />
}
