'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import {
  Users, UserCheck, LayoutGrid, LogOut,
  RefreshCw, Search, ChevronDown, ChevronRight, ShieldCheck, Download, Trash2, AlertTriangle, Eye, EyeOff,
} from 'lucide-react'

interface Participant {
  id: string
  fullName: string
  sapMailId: string
  yearType: 'TWO_YEAR' | 'FOUR_YEAR'
  attendedAt: string
  group: { groupNumber: number; yearType: string } | null
}

interface Group {
  id: string
  groupNumber: number
  yearType: 'TWO_YEAR' | 'FOUR_YEAR'
  participants: Participant[]
  _count: { participants: number }
}

interface Stats {
  totalParticipants: number
  twoYearCount: number
  fourYearCount: number
}

const YEAR_LABEL: Record<string, string> = { TWO_YEAR: '2 Year', FOUR_YEAR: '4 Year' }

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<Stats | null>(null)
  const [groups, setGroups] = useState<Group[]>([])
  const [recentParticipants, setRecentParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState<'overview' | 'groups' | 'participants'>('overview')
  const [yearFilter, setYearFilter] = useState<'ALL' | 'TWO_YEAR' | 'FOUR_YEAR'>('ALL')
  const [search, setSearch] = useState('')
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [allParticipants, setAllParticipants] = useState<Participant[]>([])
  const [showResetModal, setShowResetModal] = useState(false)
  const [resetPassword, setResetPassword] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [statsRes, partRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/participants'),
      ])
      if (statsRes.status === 401 || partRes.status === 401) {
        router.replace('/admin')
        return
      }
      const statsData = await statsRes.json()
      const partData = await partRes.json()
      setStats(statsData.stats)
      setGroups(statsData.groups)
      setRecentParticipants(statsData.recentParticipants)
      setAllParticipants(partData.participants)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => { fetchData() }, [fetchData])

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' })
    router.replace('/admin')
  }

  async function handleReset() {
    setResetLoading(true)
    try {
      const res = await fetch('/api/admin/reset', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to clear data')
        return
      }
      toast.success('All data cleared successfully')
      setShowResetModal(false)
      setResetPassword('')
      fetchData()
    } catch {
      toast.error('Failed to clear data')
    } finally {
      setResetLoading(false)
    }
  }

  async function handleExport() {
    const toastId = toast.loading('Generating Excel…')
    try {
      const res = await fetch('/api/admin/export')
      if (res.status === 401) { router.replace('/admin'); return }
      if (!res.ok) throw new Error('Export failed')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `attendance-${new Date().toISOString().slice(0, 10)}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
      toast.success('Export downloaded', { id: toastId })
    } catch {
      toast.error('Export failed', { id: toastId })
    }
  }

  const filteredGroups = groups.filter(
    (g) => yearFilter === 'ALL' || g.yearType === yearFilter
  )

  const filteredParticipants = allParticipants.filter((p) => {
    const matchYear = yearFilter === 'ALL' || p.yearType === yearFilter
    const matchSearch =
      !search ||
      p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      p.sapMailId.toLowerCase().includes(search.toLowerCase())
    return matchYear && matchSearch
  })

  function toggleGroup(id: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top nav */}
      <nav className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span className="font-bold text-slate-900">Admin Dashboard</span>
          <span className="text-slate-300 mx-1">|</span>
          <span className="text-xs text-slate-500">STAR Speed Mentoring 2026</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => { setShowResetModal(true); setResetPassword('') }}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition"
            title="Clear all data"
          >
            <Trash2 className="w-4 h-4" />
            Clear Data
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-green-600 px-3 py-2 rounded-lg hover:bg-green-50 transition"
            title="Export to Excel"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-4">
            <StatCard
              label="Total Participants"
              value={stats.totalParticipants}
              icon={<Users className="w-5 h-5" />}
              color="indigo"
            />
            <StatCard
              label="2 Year Students"
              value={stats.twoYearCount}
              icon={<UserCheck className="w-5 h-5" />}
              color="violet"
            />
            <StatCard
              label="4 Year Students"
              value={stats.fourYearCount}
              icon={<UserCheck className="w-5 h-5" />}
              color="blue"
            />
          </div>
        )}

        {/* View tabs + filters */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between px-4 pt-4 pb-0 flex-wrap gap-3">
            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
              {([['overview', 'Overview'], ['groups', 'Groups'], ['participants', 'All Participants']] as const).map(
                ([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setView(key)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      view === key
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                )
              )}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2">
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value as typeof yearFilter)}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <option value="ALL">All Years</option>
                <option value="TWO_YEAR">2 Year</option>
                <option value="FOUR_YEAR">4 Year</option>
              </select>
              {view === 'participants' && (
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="text-sm pl-8 pr-3 py-2 border border-slate-200 rounded-lg w-48 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="p-4">
            {/* Overview */}
            {view === 'overview' && (
              <div>
                <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
                  Recent Registrations
                </h3>
                <ParticipantTable participants={recentParticipants.filter(
                  (p) => yearFilter === 'ALL' || p.yearType === yearFilter
                )} />
              </div>
            )}

            {/* Groups */}
            {view === 'groups' && (
              <div className="space-y-3">
                {filteredGroups.length === 0 ? (
                  <EmptyState />
                ) : (
                  filteredGroups.map((g) => (
                    <div key={g.id} className="border border-slate-200 rounded-xl overflow-hidden">
                      <button
                        onClick={() => toggleGroup(g.id)}
                        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold text-white ${
                            g.yearType === 'TWO_YEAR' ? 'bg-violet-500' : 'bg-blue-500'
                          }`}>
                            {g.groupNumber}
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-semibold text-slate-800">
                              Group {g.groupNumber} — {YEAR_LABEL[g.yearType]}
                            </p>
                            <p className="text-xs text-slate-400">
                              {g._count.participants} / 5 members
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`w-3 h-3 rounded-full border border-white ${
                                  i < g._count.participants ? (g.yearType === 'TWO_YEAR' ? 'bg-violet-400' : 'bg-blue-400') : 'bg-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                          {expandedGroups.has(g.id) ? (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                      </button>
                      {expandedGroups.has(g.id) && (
                        <div className="border-t border-slate-200">
                          <ParticipantTable participants={g.participants} compact />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* All Participants */}
            {view === 'participants' && (
              <div>
                <p className="text-xs text-slate-400 mb-3">
                  Showing {filteredParticipants.length} participant{filteredParticipants.length !== 1 ? 's' : ''}
                </p>
                {filteredParticipants.length === 0 ? (
                  <EmptyState />
                ) : (
                  <ParticipantTable participants={filteredParticipants} />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reset confirmation modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Clear All Data</h2>
                <p className="text-sm text-slate-500">This action cannot be undone</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 bg-red-50 border border-red-100 rounded-xl p-3">
              This will permanently delete <span className="font-semibold text-red-700">all participants and groups</span> from the database. The admin account will not be affected.
            </p>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                Enter your admin password to confirm
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && resetPassword && handleReset()}
                  placeholder="Password"
                  className="w-full pr-10 pl-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-1">
              <button
                onClick={() => { setShowResetModal(false); setResetPassword('') }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                disabled={!resetPassword || resetLoading}
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {resetLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                {resetLoading ? 'Clearing…' : 'Clear All Data'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: number
  icon: React.ReactNode
  color: 'indigo' | 'violet' | 'blue'
}) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    violet: 'bg-violet-50 text-violet-600 border-violet-100',
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
  }
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
      </div>
    </div>
  )
}

function ParticipantTable({
  participants,
  compact = false,
}: {
  participants: Participant[]
  compact?: boolean
}) {
  if (participants.length === 0) return <EmptyState />
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
            {!compact && <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">SAP Mail</th>}
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Year</th>
            {!compact && <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Group</th>}
            <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Registered</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {participants.map((p) => (
            <tr key={p.id} className="hover:bg-slate-50 transition">
              <td className="px-4 py-3 font-medium text-slate-800">{p.fullName}</td>
              {!compact && <td className="px-4 py-3 text-slate-500">{p.sapMailId}</td>}
              <td className="px-4 py-3">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                  p.yearType === 'TWO_YEAR'
                    ? 'bg-violet-100 text-violet-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {YEAR_LABEL[p.yearType]}
                </span>
              </td>
              {!compact && (
                <td className="px-4 py-3 text-slate-500">
                  {p.group ? (
                    <span className="font-semibold text-slate-700">Group {p.group.groupNumber}</span>
                  ) : '—'}
                </td>
              )}
              <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">
                {new Date(p.attendedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-12 text-slate-400">
      <LayoutGrid className="w-8 h-8 mx-auto mb-2 opacity-40" />
      <p className="text-sm">No data yet</p>
    </div>
  )
}
