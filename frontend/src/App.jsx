// src/App.jsx
import { useState } from 'react'
import { Upload, FileText, ArrowRight, Home, Info, User, Sparkles, Loader2, CheckCircle, XCircle, Target } from 'lucide-react'
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts'

export default function App() {
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [parsedData, setParsedData] = useState(null) // from /parse
  const [jobDescription, setJobDescription] = useState('')
  const [scoreData, setScoreData] = useState(null) // from /score
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Step 1: Upload & Parse
  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setError('')
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('http://localhost:8080/api/resumes/upload', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Upload failed')
      const data = await res.json()
      setParsedData(data)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  // Step 2: Score with JD
  const handleScore = async () => {
    if (!parsedData || !jobDescription.trim()) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('http://localhost:8080/api/resumes/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_text: parsedData.text_excerpt,
          job_description: jobDescription,
        }),
      })
      if (!res.ok) throw new Error('Scoring failed')
      const data = await res.json()
      setScoreData(data)
    } catch (err) {
      setError(err.message || 'Scoring failed')
    } finally {
      setLoading(false)
    }
  }

  // Reset to home
  const reset = () => {
    setFile(null)
    setParsedData(null)
    setJobDescription('')
    setScoreData(null)
    setError('')
  }

  return (
    <>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 bg-black/40 backdrop-blur-xl border-b border-white/10 z-50">
        <div className="w-full px-10 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 shadow-lg">
              <FileText className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Resume100</h1>
              <p className="text-xs text-white/60">AI-powered resume insights</p>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-medium text-lg shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300">
              <Home className="w-5 h-5" /> Home
            </button>
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 border border-white/20 text-white font-medium text-lg hover:bg-white/20 transition-all duration-300">
              <Info className="w-5 h-5" /> About
            </button>
            <button className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-purple-600/80 to-pink-600/80 text-white font-medium text-lg shadow-md hover:shadow-xl hover:scale-105 transition-all duration-300">
              <User className="w-5 h-5" /> Profile
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="min-h-screen flex flex-col items-center justify-center pt-24 px-6 bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">

        {/* Step 1: Upload Page */}
        {!parsedData && !scoreData && (
          <div className="max-w-4xl w-full text-center space-y-12">
            <div className="space-y-3">
              <h2 className="text-5xl md:text-6xl font-extrabold leading-tight text-white">Your Resume,</h2>
              <h2 className="text-5xl md:text-6xl font-extrabold leading-tight">
                <span className="bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">AI-Perfected</span>
              </h2>
            </div>

            <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto">
              Get instant ATS score, keyword optimization, design feedback and personalized AI suggestions in seconds.
            </p>

            <div
              onDrop={(e) => { e.preventDefault(); setDragging(false); setFile(e.dataTransfer.files[0]) }}
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              className={`relative mx-auto w-full max-w-2xl rounded-2xl p-16 border-2 border-dashed transition-all duration-300 cursor-pointer ${
                dragging ? 'border-cyan-400 bg-cyan-400/10 scale-105 shadow-2xl' : 'border-purple-600/40 bg-white/5'
              }`}
            >
              {file ? (
                <div className="text-center">
                  <FileText className="w-20 h-20 mx-auto mb-6 text-cyan-400" />
                  <p className="text-2xl font-bold text-white">{file.name}</p>
                  <button onClick={handleUpload} disabled={loading} className="mt-6 px-10 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-xl font-semibold flex items-center gap-3 mx-auto">
                    {loading ? <Loader2 className="animate-spin" /> : 'Parse Resume'}
                  </button>
                  {error && <p className="text-red-400 mt-4">{error}</p>}
                </div>
              ) : (
                <>
                  <Upload className="w-20 h-20 mx-auto mb-8 text-purple-400 animate-pulse" />
                  <p className="text-3xl font-bold mb-3 bg-gradient-to-r from-cyan-300 to-purple-300 bg-clip-text text-transparent">Drop Your Resume Here</p>
                  <p className="text-base text-gray-400">PDF only • Instant AI Review</p>
                  <input type="file" accept=".pdf" onChange={(e) => e.target.files[0] && setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                </>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Enter Job Description */}
        {parsedData && !scoreData && (
          <div className="max-w-4xl w-full text-center space-y-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white">Great! Resume Parsed</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
                <p className="text-gray-400 text-sm">Skills Found</p>
                <p className="text-3xl font-bold text-cyan-400">{parsedData.skills?.length || 0}</p>
              </div>
              <div className="bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
                <p className="text-gray-400 text-sm">Est. Experience</p>
                <p className="text-3xl font-bold text-purple-400">{parsedData.years_experience_est || 0}+ years</p>
              </div>
              <div className="bg-white/5 backdrop-blur rounded-2xl p-6 border border-white/10">
                <p className="text-gray-400 text-sm">Status</p>
                <p className="text-2xl font-bold text-green-400">Ready</p>
              </div>
            </div>

            <div className="max-w-3xl mx-auto space-y-6">
              <label className="text-xl text-white font-medium block text-left">Paste the Job Description</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste full job description here..."
                className="w-full h-64 px-6 py-4 bg-white/10 backdrop-blur border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                onClick={handleScore}
                disabled={loading || !jobDescription.trim()}
                className="px-16 py-6 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-2xl font-bold disabled:opacity-50 flex items-center gap-4 mx-auto"
              >
                {loading ? <Loader2 className="animate-spin w-8 h-8" /> : 'Get AI Score'}
                <Target className="w-8 h-8" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Results Page - INSANE */}
        {scoreData && (
          <div className="max-w-6xl w-full space-y-16 py-12">
            <div className="text-center">
              <h2 className="text-5xl font-bold text-white mb-4">Your ATS Score</h2>
              <div className="relative inline-block">
                <div className="w-64 h-64 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 p-4 shadow-2xl">
                  <div className="w-full h-full rounded-full bg-black/50 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-7xl font-extrabold text-white">{scoreData.blended_score || scoreData.score || 0}</p>
                      <p className="text-2xl text-gray-300">/ 100</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 bg-green-500 text-white rounded-full px-6 py-3 text-xl font-bold shadow-lg">
                  {scoreData.blended_score >= 80 ? 'Outstanding!' : scoreData.blended_score >= 60 ? 'Good' : 'Needs Work'}
                </div>
              </div>
            </div>

            {/* Radar Chart */}
            <div className="bg-white/5 backdrop-blur rounded-3xl p-8 border border-white/10">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Breakdown</h3>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={[
                  { subject: 'Keywords', value: scoreData.score || 0 },
                  { subject: 'Semantic', value: scoreData.semantic_score || 0 },
                  { subject: 'Skills', value: (parsedData.skills?.length / 20) * 100 || 0 },
                  { subject: 'Experience', value: Math.min((parsedData.years_experience_est || 0) * 10, 100) },
                ]}>
                  <PolarGrid stroke="#fff3" />
                  <PolarAngleAxis dataKey="subject" stroke="#fff" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} stroke="#fff4" />
                  <Radar name="Score" dataKey="value" stroke="#a855f7" fill="#a855f7" fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Keywords */}
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white/5 backdrop-blur rounded-3xl p-8 border border-green-500/30">
                <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center gap-3"><CheckCircle /> Matched Keywords ({scoreData.matched?.length || 0})</h3>
                <div className="flex flex-wrap gap-3">
                  {scoreData.matched?.map((k, i) => (
                    <span key={i} className="px-4 py-2 bg-green-500/20 text-green-300 rounded-full text-sm font-medium">{k}</span>
                  ))}
                </div>
              </div>

              <div className="bg-white/5 backdrop-blur rounded-3xl p-8 border border-red-500/30">
                <h3 className="text-2xl font-bold text-red-400 mb-6 flex items-center gap-3"><XCircle /> Missing Keywords ({scoreData.missing?.length || 0})</h3>
                <div className="flex flex-wrap gap-3">
                  {scoreData.missing?.map((k, i) => (
                    <span key={i} className="px-4 py-2 bg-red-500/20 text-red-300 rounded-full text-sm font-medium">{k}</span>
                  ))}
                </div>
              </div>
            </div>

            <button onClick={reset} className="px-12 py-4 bg-white/10 rounded-full text-xl hover:bg-white/20 mx-auto block">
              Analyze Another Resume
            </button>
          </div>
        )}
      </div>
    </>
  )
}

