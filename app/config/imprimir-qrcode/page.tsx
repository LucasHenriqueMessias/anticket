"use client"
import React, { useState } from 'react'

export default function ImprimirQRCodePage() {
  const [mesa, setMesa] = useState<string>('')
  const [qrUrl, setQrUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const generate = () => {
    setError(null)
    const num = mesa.trim()
    if (!num) {
      setError('Informe o número da mesa')
      setQrUrl(null)
      return
    }

    // build the target menu URL
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const target = `${origin}/menu/${encodeURIComponent(num)}`

    // use a public QR generation API (no deps) - fallback to api.qrserver.com
    const size = 300
    const chartUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(
      target
    )}`
    setQrUrl(chartUrl)
  }

  const handlePrint = () => {
    if (!qrUrl) return
    const title = `Cardápio - Mesa ${mesa}`
    const html = `
      <html>
        <head>
          <title>${title}</title>
          <style>
            body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 24px; color: #0f1720 }
            .wrap { display:flex; flex-direction:column; align-items:center; justify-content:center; }
            .meta { margin-top:12px; font-size:18px }
            img { width:320px; height:320px }
            @media print { body { margin: 0 } }
          </style>
        </head>
        <body>
          <div class="wrap">
            <h1>${title}</h1>
            <img src="${qrUrl}" alt="QR Code para ${title}" />
            <div class="meta">Aponte a câmera do celular para o QR code ou abra: ${typeof window !== 'undefined' ? window.location.origin : ''}/menu/${mesa}</div>
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `

    const w = window.open('', '_blank', 'noopener,noreferrer')
    if (w) {
      w.document.open()
      w.document.write(html)
      w.document.close()
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Imprimir QR Code do Cardápio</h1>

      <div className="space-y-3">
        <label className="block text-sm font-medium">Número da mesa</label>
        <input
          className="border p-2 rounded w-40"
          value={mesa}
          onChange={(e) => setMesa(e.target.value)}
          placeholder="Ex: 1"
        />

        <div className="flex gap-2">
          <button className="px-4 py-2 bg-teal-600 text-white rounded" onClick={generate}>
            Gerar QR Code
          </button>
          <button
            className={`px-4 py-2 rounded ${qrUrl ? 'bg-gray-200 text-gray-800' : 'bg-gray-100 text-gray-400'}`}
            onClick={handlePrint}
            disabled={!qrUrl}
          >
            Imprimir
          </button>
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}

        {qrUrl && (
          <div className="mt-4">
            <div className="mb-2 text-sm text-gray-700">Preview</div>
            <div className="p-4 bg-white inline-block">
              <img src={qrUrl} alt={`QR Code da mesa ${mesa}`} />
              <div className="mt-2 text-sm text-gray-600">Abra a câmera e aponte para o QR</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
