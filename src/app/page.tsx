'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { UserCheck, Mail, User, Calendar, ArrowRight, Loader2 } from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ fullName: '', sapMailId: '', yearType: '' })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!form.yearType) {
      toast.error('Please select your programme duration')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Registration failed')
        return
      }

      if (data.participant.alreadyRegistered) {
        toast.success('Welcome back! Redirecting to your dashboard…')
      } else {
        toast.success('Attendance marked! Welcome!')
      }

      sessionStorage.setItem('participant', JSON.stringify(data.participant))
      router.push('/dashboard')
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-200 mb-4">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">STAR Speed Mentoring 2026</h1>
          <p className="text-slate-500 mt-1 text-sm">Attendance &amp; Activity Management</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200 p-8 border border-slate-100">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">Register your attendance</h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Priya Sharma"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                />
              </div>
            </div>

            {/* SAP Mail */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">SAP Mail ID</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="yourname@sap.com"
                  value={form.sapMailId}
                  onChange={(e) => setForm({ ...form, sapMailId: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                />
              </div>
            </div>

            {/* Year Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Calendar className="inline w-4 h-4 mr-1 -mt-0.5" />
                Programme Duration
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['2Year', '4Year'] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setForm({ ...form, yearType: y })}
                    className={`relative py-4 rounded-xl border-2 text-sm font-semibold transition-all duration-200 ${
                      form.yearType === y
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-[1.02]'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50'
                    }`}
                  >
                    {y === '2Year' ? '2 Year' : '4 Year'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold text-sm transition-all duration-200 shadow-md shadow-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Join
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* <p className="text-center text-xs text-slate-400 mt-6">
            Already registered?{' '}
            <span className="text-indigo-500">Re-enter your details to view your group.</span>
          </p> */}
        </div>

        {/* Admin link */}
        <p className="text-center mt-6 text-xs text-slate-400">
          <a href="/admin" className="text-indigo-500 hover:text-indigo-700 font-medium">
            Go to Admin Dashboard →
          </a>
        </p>
      </div>
    </main>
  )
}
