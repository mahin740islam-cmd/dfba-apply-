import { isConfigured } from './lib/supabase'
import Apply from './Apply'

export default function App() {
  if (!isConfigured) {
    return (
      <main className="mx-auto max-w-lg p-4">
        <p className="err">Site setup is incomplete (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY missing). Please add the environment variables in Netlify.</p>
      </main>
    )
  }
  return <Apply />
}
