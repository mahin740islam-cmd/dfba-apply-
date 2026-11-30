import { useState } from 'react'
import { supabase } from './lib/supabase'
import { BRANCHES, LEVELS, YEARS, batchLabel } from './lib/options'

const BUCKET = 'student-photos'
const PHONE = /^01[3-9][0-9]{8}$/
const bnDigits = (v) => String(v || '').replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
const cleanPhone = (v) => bnDigits(v).replace(/[\s-]/g, '')

const EMPTY = { name: '', college: '', branch: '', version: '', level: '', batch_year: '', phone: '', guardian_phone: '', address: '', website: '' }

// Explain the real cause of an error in plain English
function explain(ex) {
  const msg = String(ex?.message || ex || '')
  const low = msg.toLowerCase()
  const code = String(ex?.code || ex?.statusCode || '')
  if (low.includes('failed to fetch') || low.includes('networkerror') || low.includes('load failed'))
    return 'Could not connect to the server. Please check your internet connection and try again.'
  if (code === 'PGRST204' || low.includes("could not find the '"))
    return 'Setup incomplete: the new form fields are not added to the database yet. Please contact the admin. [' + msg + ']'
  if (code === 'PGRST205' || code === '42P01' || low.includes('could not find the table') || low.includes('does not exist'))
    return 'Setup incomplete: the database table is missing. Please contact the admin. [' + msg + ']'
  if (low.includes('bucket not found'))
    return 'Setup incomplete: the photo storage is missing. Please contact the admin.'
  if (code === '42501' || code === '403' || low.includes('row-level security') || low.includes('violates row-level'))
    return 'Permission denied: the database rules are not set up correctly. Please contact the admin. [' + msg + ']'
  if (low.includes('phones_differ'))
    return 'Student and guardian phone numbers must be different.'
  if (low.includes('photo_required'))
    return 'A profile picture is required.'
  if (code === '23514' || low.includes('check constraint'))
    return 'Some information is in the wrong format. Phone numbers must be 11 digits (01XXXXXXXXX). [' + msg + ']'
  if (low.includes('mime') || low.includes('file size') || low.includes('too large') || code === '413')
    return 'The photo could not be uploaded. Please choose a JPG or PNG image under 5 MB.'
  if (low.includes('invalid api key') || low.includes('apikey') || low.includes('jwt'))
    return 'Site configuration error: the API key is invalid. Please contact the admin.'
  return 'Submission failed: ' + msg
}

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
    if (!p.type.startsWith('image/')) { setErr('Please upload an image file only.'); return }
    if (p.size > 5 * 1024 * 1024) { setErr('The image must be smaller than 5 MB.'); return }
    setErr(''); setFile(p); setPreview(URL.createObjectURL(p))
  }

  async function submit(e) {
    e.preventDefault()
    if (f.website) return // bot trap
    setErr('')
    const row = {
      name: f.name.trim(), college: f.college.trim() || null,
      branch: f.branch, version: f.version, level: f.level, batch_year: Number(f.batch_year) || null,
      batch_name: batchLabel(f.level, f.batch_year) || null,
      phone: cleanPhone(f.phone), guardian_phone: cleanPhone(f.guardian_phone), address: f.address.trim() || null,
    }
    if (row.name.length < 2) return setErr('Please enter your full name.')
    if (!file) return setErr('A profile picture is required. Please upload your photo.')
    if (!row.branch) return setErr('Please select a branch (শাখা).')
    if (!row.version) return setErr('Please select a version (Bangla / English).')
    if (!row.level) return setErr('Please select HSC or SSC.')
    if (!row.batch_year) return setErr('Please select a batch year.')
    if (!PHONE.test(row.phone)) return setErr('Student phone number must be 11 digits (01XXXXXXXXX).')
    if (!PHONE.test(row.guardian_phone)) return setErr('Guardian phone number must be 11 digits (01XXXXXXXXX).')
    if (row.phone === row.guardian_phone) return setErr('Student and guardian phone numbers must be different. Please enter the guardian\'s own number.')

    setBusy(true)
    try {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
      const path = `applications/${crypto.randomUUID()}.${ext || 'jpg'}`
      const up = await supabase.storage.from(BUCKET).upload(path, file)
      if (up.error) throw up.error
      row.photo_path = path
      const { error } = await supabase.from('student_applications').insert(row)
      if (error) throw error
      setDone(true); setF(EMPTY); setFile(null); setPreview('')
    } catch (ex) {
      console.error('Submit error:', ex)
      setErr(explain(ex))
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
          <p className="okmsg">Your application has been submitted! Your student ID will be created once the admin reviews and approves it.</p>
          <button className="btn-ghost" onClick={() => setDone(false)}>Submit another application</button>
        </div>
      ) : (
        <form onSubmit={submit} className="card space-y-3" noValidate>
          {err && <p className="err" role="alert">{err}</p>}
          <div className="flex items-center gap-4">
            {preview
              ? <img src={preview} alt="Preview" className="h-16 w-16 rounded-full object-cover" />
              : <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700">{f.name.trim()[0]?.toUpperCase() || '?'}</span>}
            <div>
              <label className="label" htmlFor="ph">Profile picture *</label>
              <input id="ph" type="file" accept="image/*" onChange={pick} className="text-sm" />
            </div>
          </div>
          <div><label className="label" htmlFor="nm">Full name *</label><input id="nm" className="input" required maxLength={100} autoComplete="name" value={f.name} onChange={set('name')} /></div>
          <div><label className="label" htmlFor="cl">College / School</label><input id="cl" className="input" maxLength={150} value={f.college} onChange={set('college')} /></div>
          <div>
            <label className="label" htmlFor="br">Branch / শাখা *</label>
            <select id="br" className="input" value={f.branch} onChange={set('branch')}>
              <option value="">Select…</option>
              {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="vr">Version / ভার্সন *</label>
            <select id="vr" className="input" value={f.version} onChange={set('version')}>
              <option value="">Select…</option>
              <option value="Bangla">Bangla Version (বাংলা ভার্সন)</option>
              <option value="English">English Version (ইংলিশ ভার্সন)</option>
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="lv">Course / কোর্স *</label>
              <select id="lv" className="input" value={f.level} onChange={set('level')}>
                <option value="">Select…</option>
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="by">Batch year / ব্যাচ *</label>
              <select id="by" className="input" value={f.batch_year} onChange={set('batch_year')}>
                <option value="">Select…</option>
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="sp">Student phone *</label><input id="sp" className="input" inputMode="tel" maxLength={14} placeholder="01XXXXXXXXX" value={f.phone} onChange={set('phone')} /></div>
            <div><label className="label" htmlFor="gp">Guardian phone *</label><input id="gp" className="input" inputMode="tel" maxLength={14} placeholder="01XXXXXXXXX" value={f.guardian_phone} onChange={set('guardian_phone')} /></div>
          </div>
          <div><label className="label" htmlFor="ad">Address</label><input id="ad" className="input" maxLength={250} value={f.address} onChange={set('address')} /></div>
          <input value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
          <button className="btn w-full" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'}</button>
        </form>
      )}
    </main>
  )
}
