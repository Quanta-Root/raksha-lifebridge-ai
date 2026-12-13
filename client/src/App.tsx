import { useEffect, useRef, useState } from 'react'
import {
  Activity, AlertTriangle, ArrowRight, CheckCircle2, Clock,
  Download, Languages, Loader2, MapPin, Shield, Siren, Users, X, Zap
} from 'lucide-react'

type Analysis = {
  category: string
  severity: string
  summary: string
  location: string
  peopleAffected: string
  risks: string[]
  immediateActions: string[]
  authoritiesToContact: string[]
  missingInformation: string[]
  reasoning: string
  confidence?: string
}

const severityColors: Record<string, string> = {
  Critical: 'border-red-500/40 bg-red-500/10 text-red-300',
  High: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
  Moderate: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
  Low: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  Unclear: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
}

export default function App() {
  const [description, setDescription] = useState('')
  const [language, setLanguage] = useState('English')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [disclaimer, setDisclaimer] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function chooseFile(selected?: File) {
    if (!selected) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Use a JPEG, PNG, or WEBP image.')
      return
    }
    if (selected.size > 8 * 1024 * 1024) {
      setError('Image must be 8 MB or smaller.')
      return
    }
    setError('')
    setFile(selected)
  }

  async function analyze(e: React.FormEvent) {
    e.preventDefault()
    if (description.trim().length < 10 && !file) {
      setError('Enter at least 10 characters or upload an image.')
      return
    }

    setLoading(true)
    setError('')
    setAnalysis(null)

    const body = new FormData()
    body.append('description', description.trim())
    body.append('language', language)
    if (file) body.append('image', file)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/analyze`, { method: 'POST', body })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Analysis failed.')
      if (!data.analysis) throw new Error('Unexpected analysis response.')
      setAnalysis(data.analysis)
      setDisclaimer(data.disclaimer || 'AI-generated guidance. Verify information with emergency professionals.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect to RAKSHA.')
    } finally {
      setLoading(false)
    }
  }

  function exportReport() {
    if (!analysis) return
    const report = [
      'RAKSHA — LIFEBridge AI INCIDENT REPORT',
      `Generated: ${new Date().toLocaleString()}`,
      `Category: ${analysis.category}`,
      `Severity: ${analysis.severity}`,
      `Location: ${analysis.location}`,
      `People affected: ${analysis.peopleAffected}`,
      '',
      'SUMMARY', analysis.summary,
      '',
      'IMMEDIATE ACTIONS', ...analysis.immediateActions.map((x, i) => `${i + 1}. ${x}`),
      '',
      'RISKS', ...analysis.risks.map(x => `- ${x}`),
      '',
      'AUTHORITIES TO CONTACT', ...analysis.authoritiesToContact.map(x => `- ${x}`),
      '',
      'MISSING INFORMATION', ...analysis.missingInformation.map(x => `- ${x}`),
      '',
      'REASONING', analysis.reasoning,
      '',
      'DISCLAIMER', disclaimer,
    ].join('\n')

    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'raksha-incident-report.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  const severityClass = severityColors[analysis?.severity || 'Unclear'] || severityColors.Unclear

  return (
    <div className="min-h-screen bg-[#080d18] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#080d18]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-teal-400 p-2.5 text-slate-950"><Shield size={24}/></div>
            <div>
              <div className="text-xl font-black tracking-[.2em]">RAKSHA</div>
              <div className="text-[10px] tracking-[.25em] text-teal-400">LIFEBRIDGE AI</div>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-emerald-400/20 px-3 py-2 text-xs text-emerald-300 sm:flex">
            <span className="h-2 w-2 rounded-full bg-emerald-400"/> SYSTEM READY
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <Languages size={17}/>
            <select aria-label="Analysis language" value={language} onChange={e => setLanguage(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#111a2a] p-2">
              <option>English</option><option>Hindi</option>
            </select>
          </label>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10">
        <section className="mb-9 grid gap-6 lg:grid-cols-[1fr_340px] lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/5 px-3 py-2 text-xs tracking-wider text-teal-300">
              <Activity size={15}/> EMERGENCY INTELLIGENCE PLATFORM
            </div>
            <h1 className="text-4xl font-black leading-tight sm:text-6xl">
              When every second <span className="text-teal-400">matters.</span>
            </h1>
            <p className="mt-4 max-w-2xl leading-7 text-slate-400">
              Turn unstructured crisis reports into clear incident summaries,
              risk signals, and actionable next steps.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#111a2a] p-5">
            <div className="mb-2 flex items-center gap-2 font-bold"><Siren className="text-teal-400"/> Emergency first</div>
            <p className="text-sm leading-6 text-slate-400">
              If someone is in immediate danger, contact emergency services directly.
              In India, call <strong className="text-white">112</strong>.
              RAKSHA does not dispatch help.
            </p>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-white/10 bg-[#111a2a] p-5 sm:p-7">
            <div className="mb-6">
              <div className="text-xs font-bold tracking-widest text-teal-400">01 / INCIDENT INTAKE</div>
              <h2 className="mt-2 text-xl font-bold">Describe the situation</h2>
            </div>

            <form onSubmit={analyze} className="space-y-5">
              <div>
                <label htmlFor="description" className="mb-2 block text-sm text-slate-300">What happened?</label>
                <textarea id="description" value={description} onChange={e => setDescription(e.target.value)}
                  maxLength={5000} rows={7}
                  placeholder="Describe the incident, visible hazards, possible injuries, and any known location..."
                  className="w-full rounded-xl border border-white/10 bg-[#080f1d] p-4 text-sm leading-6 outline-none placeholder:text-slate-600 focus:border-teal-400"/>
                <div className="mt-1 text-right text-xs text-slate-500">{description.length}/5000</div>
              </div>

              <div>
                <div className="mb-2 text-sm text-slate-300">Incident image <span className="text-slate-500">(optional)</span></div>
                {preview ? (
                  <div className="relative overflow-hidden rounded-xl border border-white/10">
                    <img src={preview} alt="Selected incident" className="max-h-52 w-full bg-black/30 object-contain"/>
                    <button type="button" aria-label="Remove image" onClick={() => setFile(null)}
                      className="absolute right-3 top-3 rounded-lg bg-black/70 p-2"><X size={17}/></button>
                    <div className="bg-[#080f1d] p-2 text-xs text-slate-400">{file?.name}</div>
                  </div>
                ) : (
                  <button type="button" onClick={() => fileInput.current?.click()}
                    className="flex w-full flex-col items-center rounded-xl border border-dashed border-slate-600 bg-[#080f1d] px-4 py-7 hover:border-teal-400">
                    <span className="mb-2 text-2xl text-teal-400">＋</span>
                    <span className="text-sm font-semibold">Upload incident image</span>
                    <span className="mt-1 text-xs text-slate-500">JPEG, PNG or WEBP · Maximum 8 MB</span>
                  </button>
                )}
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp"
                  className="hidden" onChange={e => chooseFile(e.target.files?.[0])}/>
              </div>

              {error && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"><AlertTriangle className="mr-2 inline" size={16}/>{error}</div>}

              <button type="submit" disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-4 font-bold text-slate-950 hover:bg-teal-300 disabled:opacity-60">
                {loading ? <><Loader2 className="animate-spin" size={19}/> Analyzing incident...</> : <>Analyze incident <ArrowRight size={19}/></>}
              </button>
              <p className="text-center text-xs leading-5 text-slate-500">
                Avoid submitting names, phone numbers, or unnecessary personal information.
              </p>
            </form>
          </section>

          <section className="min-w-0 rounded-2xl border border-white/10 bg-[#111a2a] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold tracking-widest text-teal-400">02 / RESPONSE INTELLIGENCE</div>
                <h2 className="mt-2 text-xl font-bold">Incident assessment</h2>
              </div>
              {analysis && <button onClick={exportReport} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs hover:border-teal-400"><Download size={15}/> Export</button>}
            </div>

            {!analysis && !loading && (
              <div className="flex min-h-[480px] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#080f1d]/60 p-6 text-center">
                <div className="rounded-2xl border border-teal-400/20 bg-teal-400/5 p-5 text-teal-400"><Shield size={38}/></div>
                <h3 className="mt-5 text-lg font-bold">Awaiting incident report</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">Submit a description or image to generate an AI-assisted assessment with urgency, potential risks, and recommended next steps.</p>
                <div className="mt-6 flex items-center gap-2 text-xs text-slate-600"><Clock size={14}/> Analysis appears here</div>
              </div>
            )}

            {loading && <div className="flex min-h-[480px] flex-col items-center justify-center text-center"><Loader2 size={42} className="animate-spin text-teal-400"/><h3 className="mt-5 font-bold">Analyzing incident</h3><p className="mt-2 text-sm text-slate-500">Preparing response guidance...</p></div>}

            {analysis && (
              <div className="space-y-5">
                <div className={`flex items-center justify-between rounded-xl border p-4 ${severityClass}`}>
                  <div><div className="text-xs font-bold tracking-widest">ASSESSED SEVERITY</div><div className="mt-1 text-2xl font-black">{analysis.severity}</div></div>
                  <span className="rounded-full border border-current/20 px-3 py-1 text-xs">{analysis.category}</span>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#080f1d] p-4">
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-bold"><Activity size={16} className="text-teal-400"/> Incident summary</h3>
                  <p className="text-sm leading-6 text-slate-300">{analysis.summary}</p>
                  <p className="mt-3 text-xs leading-5 text-slate-500">{analysis.reasoning}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-[#080f1d] p-4"><div className="mb-2 flex items-center gap-2 text-xs text-slate-500"><MapPin size={14}/> LOCATION</div><div className="text-sm">{analysis.location || 'Unknown'}</div></div>
                  <div className="rounded-xl border border-white/10 bg-[#080f1d] p-4"><div className="mb-2 flex items-center gap-2 text-xs text-slate-500"><Users size={14}/> PEOPLE AFFECTED</div><div className="text-sm">{analysis.peopleAffected || 'Unknown'}</div></div>
                </div>

                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold"><Zap size={16} className="text-teal-400"/> Immediate actions</h3>
                  <div className="space-y-2">{analysis.immediateActions?.map((item, i) => <div key={i} className="flex gap-3 rounded-lg border border-teal-400/10 bg-teal-400/5 p-3 text-sm leading-5 text-slate-300"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-teal-400"/>{item}</div>)}</div>
                </div>

                <div><h3 className="mb-3 flex items-center gap-2 text-sm font-bold"><AlertTriangle size={16} className="text-orange-400"/> Potential risks</h3><ul className="space-y-2">{analysis.risks?.map((x, i) => <li key={i} className="rounded-lg bg-orange-400/5 p-3 text-sm text-slate-300">• {x}</li>)}</ul></div>

                <div><h3 className="mb-3 text-sm font-bold">Authorities to contact</h3><div className="flex flex-wrap gap-2">{analysis.authoritiesToContact?.map((x, i) => <span key={i} className="rounded-full border border-sky-400/20 bg-sky-400/5 px-3 py-1.5 text-xs text-sky-200">{x}</span>)}</div></div>

                <div><h3 className="mb-3 text-sm font-bold">Information still needed</h3><ul className="space-y-2">{analysis.missingInformation?.map((x, i) => <li key={i} className="text-sm text-slate-400">• {x}</li>)}</ul></div>

                <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-xs leading-5 text-yellow-100/70"><strong className="text-yellow-200">Important: </strong>{disclaimer}</div>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-xs text-slate-600 sm:flex-row">
          <div className="flex items-center gap-2"><Shield size={14}/> RAKSHA · LIFEBridge AI</div>
          <div>AI-assisted crisis information · Human responders remain essential</div>
        </footer>
      </main>
    </div>
  )
}
