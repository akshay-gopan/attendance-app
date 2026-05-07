'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { QrCode, Download, ExternalLink } from 'lucide-react'

export default function QRPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [url, setUrl] = useState('')

  useEffect(() => {
    const appUrl = window.location.origin
    setUrl(appUrl)
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, appUrl, {
        width: 280,
        margin: 2,
        color: { dark: '#312e81', light: '#ffffff' },
      })
    }
  }, [])

  function downloadQR() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'event-attendance-qr.png'
    link.href = canvas.toDataURL()
    link.click()
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950">
      <div className="text-center animate-fade-in">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 mb-5">
          <QrCode className="w-7 h-7 text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">Scan to Register</h1>
        <p className="text-slate-400 text-sm mb-6">Scan the QR code to mark your attendance</p>

        <div className="bg-white p-4 rounded-3xl shadow-2xl inline-block mb-5">
          <canvas ref={canvasRef} className="rounded-xl" />
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="text-slate-400 text-xs break-all max-w-xs">{url}</p>
          <div className="flex gap-3">
            <button
              onClick={downloadQR}
              className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition"
            >
              <Download className="w-4 h-4" />
              Download QR
            </button>
            <a
              href="/"
              className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl transition border border-white/10"
            >
              <ExternalLink className="w-4 h-4" />
              Open App
            </a>
          </div>
        </div>
      </div>
    </main>
  )
}
