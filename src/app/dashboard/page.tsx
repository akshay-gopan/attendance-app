'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Users, Hash, Calendar, Mail, CheckCircle, ArrowLeft, Sparkles } from 'lucide-react'

interface ParticipantData {
  id: string
  fullName: string
  sapMailId: string
  yearType: 'TWO_YEAR' | 'FOUR_YEAR'
  groupNumber: number
  attendedAt: string
  alreadyRegistered: boolean
}

const YEAR_LABEL: Record<string, string> = {
  TWO_YEAR: '2 Year',
  FOUR_YEAR: '4 Year',
}

const GROUP_COLORS = [
  'from-violet-500 to-indigo-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-fuchsia-500 to-purple-600',
]

export default function DashboardPage() {
  const router = useRouter()
  const [participant, setParticipant] = useState<ParticipantData | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem('participant')
    if (!stored) {
      router.replace('/')
      return
    }
    setParticipant(JSON.parse(stored))
  }, [router])

  if (!participant) return null

  const colorClass = GROUP_COLORS[(participant.groupNumber - 1) % GROUP_COLORS.length]
  const yearLabel = YEAR_LABEL[participant.yearType] ?? participant.yearType

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="w-full max-w-md animate-slide-up">
        {/* Success header */}
        <div className="text-center mb-6">
          {participant.alreadyRegistered ? (
            <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              <Calendar className="w-3.5 h-3.5" />
              Already registered
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-3">
              <CheckCircle className="w-3.5 h-3.5" />
              Attendance marked
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {participant.fullName.split(' ')[0]}!
          </h1>
          <p className="text-slate-500 text-sm mt-1">Here&apos;s your activity group assignment</p>
        </div>

        {/* Group card */}
        <div className={`bg-gradient-to-br ${colorClass} rounded-3xl p-8 text-white shadow-2xl mb-5 text-center relative overflow-hidden`}>
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white" />
            <div className="absolute -bottom-8 -left-8 w-40 h-40 rounded-full bg-white" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-center gap-2 mb-2 opacity-80">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium uppercase tracking-widest">{yearLabel} Programme</span>
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-white/70 text-sm mb-1">Your Group</p>
            <div className="text-8xl font-black tracking-tighter leading-none my-2">
              {participant.groupNumber}
            </div>
            <p className="text-white/80 text-sm">Please join Group {participant.groupNumber}</p>
          </div>
        </div>

        {/* Info card */}
        <div className="bg-white rounded-2xl shadow-lg shadow-slate-100 p-5 border border-slate-100 space-y-3">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Your Details</h3>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Full Name</p>
              <p className="text-sm font-medium text-slate-800">{participant.fullName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
              <Mail className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">SAP Mail</p>
              <p className="text-sm font-medium text-slate-800">{participant.sapMailId}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
              <Hash className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Programme</p>
              <p className="text-sm font-medium text-slate-800">{yearLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0">
              <Calendar className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Registered At</p>
              <p className="text-sm font-medium text-slate-800">
                {new Date(participant.attendedAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => { sessionStorage.removeItem('participant'); router.push('/') }}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </div>
    </main>
  )
}
