import { useState } from 'react'
import { supabase } from './lib/supabase'

const BUCKET = 'student-photos'
const PHONE = /^01[3-9][0-9]{8}$/
const bnDigits = (v) => String(v || '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
const cleanPhone = (v) => bnDigits(v).replace(/[\s-]/g, '')

const EMPTY = { name: '', college: '', batch_name: '', phone: '', guardian_phone: '', address: '', website: '' }

export default function Apply() {
  const [f, setF] = useState(EMPTY)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  function pick(e) {
    const p = e.target.files?.[0]
    if (!p) return
    if (!p.type.startsWith('image/')) { setErr('Shudhu chobi (image) upload korte parbe.'); return }
    if (p.size > 5 * 1024 * 1024) { setErr('Chobi 5MB er choto hote hobe.'); return }
    setErr(''); setFile(p); setPreview(URL.createObjectURL(p))
  }

  async function submit(e) {
    e.preventDefault()
    if (f.website) return // bot trap
    setErr('')
    const row = {
      name: f.name.trim(), college: f.college.trim() || null, batch_name: f.batch_name.trim() || null,
      phone: cleanPhone(f.phone), guardian_phone: cleanPhone(f.guardian_phone), address: f.address.trim() || null,
    }
    if (row.name.length < 2) return setErr('Tomar nam likho.')
    if (!PHONE.test(row.phone)) return setErr('Student er phone number 11 digit hote hobe (01XXXXXXXXX).')
    if (!PHONE.test(row.guardian_phone)) return setErr('Guardian er phone number 11 digit hote hobe (01XXXXXXXXX).')

    setBusy(true)
    try {
      if (file) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
        const path = `applications/${crypto.randomUUID()}.${ext || 'jpg'}`
        const up = await supabase.storage.from(BUCKET).upload(path, file)
        if (up.error) throw up.error
        row.photo_path = path
      }
      const { error } = await supabase.from('student_applications').insert(row)
      if (error) throw error
      setDone(true); setF(EMPTY); setFile(null); setPreview('')
    } catch {
      setErr('Submit hoy nai. Internet check kore abar try koro.')
    } finally { setBusy(false) }
  }

  return (
    <main className="mx-auto max-w-lg p-4">
      <div className="mb-4">
        <h1 className="text-xl font-bold">Dr. Farah's Biology Academy</h1>
        <p className="text-sm text-slate-500">Student admission form</p>
      </div>

      {done ? (
        <div className="card space-y-3">
          <p className="okmsg">Submit hoyeche! Admin check kore approve korle tomar ID toiri hobe.</p>
          <button className="btn-ghost" onClick={() => setDone(false)}>Aro ekjon er form fillup koro</button>
        </div>
      ) : (
        <form onSubmit={submit} className="card space-y-3" noValidate>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="flex items-center gap-4">
            {preview
              ? <img src={preview} alt="Preview" className="h-16 w-16 rounded-full object-cover" />
              : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">{f.name.trim()[0]?.toUpperCase() || '?'}</span>}
            <div>
              <label className="label" htmlFor="ph">Profile picture (optional)</label>
              <input id="ph" type="file" accept="image/*" onChange={pick} className="text-sm" />
            </div>
          </div>
          <div><label className="label" htmlFor="nm">Full name *</label><input id="nm" className="input" required maxLength={100} autoComplete="name" value={f.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="cl">College / School</label><input id="cl" className="input" maxLength={150} value={f.college} onChange={set('college')} /></div>
          <div><label className="label" htmlFor="bt">Batch / Course (e.g. HSC 26)</label><input id="bt" className="input" maxLength={100} value={f.batch_name} onChange={set('batch_name')} /></div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="sp">Student phone *</label><input id="sp" className="input" inputMode="tel" maxLength={14} placeholder="01XXXXXXXXX" value={f.phone} onChange={set('phone')} /></div>
            <div><label className="label" htmlFor="gp">Guardian phone *</label><input id="gp" className="input" inputMode="tel" maxLength={14} placeholder="01XXXXXXXXX" value={f.guardian_phone} onChange={set('guardian_phone')} /></div>
          </div>
          <div><label className="label" htmlFor="ad">Address</label><input id="ad" className="input" maxLength={250} value={f.address} onChange={set('address')} /></div>
          <input value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
          <button className="btn w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit'}</button>
        </form>
      )}
    </main>
  )
}
