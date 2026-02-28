'use client'
import React, { useState } from 'react'
import { collection, query, where, getDocs, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore'
import { db } from '../../src/lib/firebase'
import Card from '../../src/components/Card'
import { useStore } from '../../src/store/useStore'
import { Pedido, Comanda } from '../../src/types'

export default function CaixaPage() {
  const [numero, setNumero] = useState('')
  const [comanda, setComanda] = useState<Comanda | null>(null)
  const [comandaPedidos, setComandaPedidos] = useState<Pedido[]>([])
  const [comandas, setComandas] = useState<Comanda[]>([])
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const buscar = async () => {
    setMessage(null)
    setComanda(null)
    setLoading(true)
    try {
      const input = numero.trim()
      let mesaId: string | null = null

      // Try to find mesa by 'numero' field (number or string), then by document id
      const asNumber = Number(input)
      if (input !== '') {
        // try numeric match first
        if (!Number.isNaN(asNumber)) {
          const q = query(collection(db, 'mesas'), where('numero', '==', asNumber))
          const mesasSnap = await getDocs(q)
          if (!mesasSnap.empty) {
            mesaId = mesasSnap.docs[0].id
          }
        }

        // fallback: maybe 'numero' was stored as a string in Firestore
        if (!mesaId) {
          try {
            const q2 = query(collection(db, 'mesas'), where('numero', '==', input))
            const mesasSnap2 = await getDocs(q2)
            if (!mesasSnap2.empty) {
              mesaId = mesasSnap2.docs[0].id
            }
          } catch (e) {
            console.warn('fallback mesa lookup (string) failed', e)
          }
        }

        // final attempt: check if the input is the document id
        if (!mesaId) {
          try {
            const ref = doc(db, 'mesas', input)
            const mesaSnap = await getDoc(ref)
            if (mesaSnap.exists()) {
              mesaId = mesaSnap.id
            }
          } catch (e) {
            console.error('doc lookup for mesa failed', e)
          }
        }
          // fallback: if there is no 'mesas' collection but comandas reference mesaId directly
          // try to find any comanda that uses this mesa id (open or closed) and use input as mesaId
          if (!mesaId) {
            try {
              const cQ = query(collection(db, 'comandas'), where('mesaId', '==', input))
              const cSnap = await getDocs(cQ)
              if (!cSnap.empty) {
                mesaId = input
              }
            } catch (e) {
              console.warn('fallback comanda lookup failed', e)
            }
          }
      }

      if (!mesaId) {
        setMessage('Mesa não encontrada')
        setLoading(false)
        return
      }

      // fetch pedidos for mesaId
      const pedidosQ = query(collection(db, 'pedidos'), where('mesaId', '==', mesaId))
      const pedidosSnap = await getDocs(pedidosQ)
      const items: any[] = []
      pedidosSnap.forEach((d) => items.push({ id: d.id, ...(d.data() as any) }))

      // now fetch ONLY open comandas for this mesa and show them
      const comandasQ = query(collection(db, 'comandas'), where('mesaId', '==', mesaId), where('aberta', '==', true))
      const comSnap = await getDocs(comandasQ)
      const comArr: Comanda[] = []
      comSnap.forEach((d) => comArr.push({ id: d.id, ...(d.data() as any) }))

      if (comArr.length === 0) {
        setMessage('Nenhuma comanda aberta para essa mesa')
        setComandas([])
        setComanda(null)
        setComandaPedidos([])
      } else {
        // sort by createdAt desc (best-effort, serverTimestamp may be null for recent docs in dev)
        comArr.sort((a: any, b: any) => {
          const ta = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : a.createdAt?.seconds ? a.createdAt.seconds * 1000 : 0
          const tb = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : b.createdAt?.seconds ? b.createdAt.seconds * 1000 : 0
          return tb - ta
        })
        setComandas(comArr)
        const first = comArr[0]
        setComanda(first)

        // fetch pedidos for the selected comanda
        const pedidosQ2 = query(collection(db, 'pedidos'), where('comandaId', '==', first.id))
        const pedidosSnap2 = await getDocs(pedidosQ2)
        const items2: any[] = []
        pedidosSnap2.forEach((d) => items2.push({ id: d.id, ...(d.data() as any) }))
        setComandaPedidos(items2)
        setMessage(`Encontrado(s) ${items2.length} pedido(s) para a comanda selecionada`)
      }
    } catch (err: any) {
      console.error(err)
      setMessage('Erro ao buscar comanda: ' + (err?.message ?? err))
    } finally {
      setLoading(false)
    }
  }



  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Caixa</h1>
        <p className="text-gray-600">Busque comandas por número da mesa e finalize pagamentos.</p>
      </header>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="sr-only">Número da mesa</label>
          <input
            className="border p-3 rounded flex-1 shadow-sm"
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            placeholder="Número da mesa (ex: 1)"
          />
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md shadow" onClick={buscar} disabled={loading}>
              {loading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>
        </div>
        {message && <div className="mt-3 text-sm text-gray-700">{message}</div>}
      </Card>

      <div className="mt-6">
        {comandas.length === 0 ? (
          <div className="text-sm text-gray-500 mt-4">Nenhuma comanda carregada</div>
        ) : (
          <div className="space-y-4">
            {/* comandas list removed - show only the selected comanda details */}

            <Card>
              <div className="font-semibold mb-2">Mesa: {comanda?.mesaId}</div>
                {comandaPedidos.length === 0 ? (
                  <div className="text-sm text-gray-500">Nenhum pedido para esta comanda</div>
                ) : (
                  <div className="space-y-3">
                    {comandaPedidos.map((it) => (
                      <div key={it.id} className="p-3 border rounded bg-gray-50">
                        <div className="flex justify-between items-start">
                          <div>
                              <div className="text-xs text-gray-500">{it.timestamp?.toDate ? new Date(it.timestamp.toDate()).toLocaleString() : (it.timestamp?.seconds ? new Date(it.timestamp.seconds * 1000).toLocaleString() : '')}</div>
                          </div>
                          <div className="text-sm font-medium">R$ {it.itens.reduce((s: number, i: any) => s + i.preco * i.qtd, 0).toFixed(2)}</div>
                        </div>
                        <div className="mt-2 text-sm text-gray-700">
                          {it.itens.map((it2: any, idx: number) => (
                            <div key={idx} className="flex justify-between">
                              <div>{it2.qtd}x {it2.nome}</div>
                              <div>R$ {(it2.preco * it2.qtd).toFixed(2)}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 text-right font-bold text-lg">
                  Total: R$ {comandaPedidos.reduce((s, p) => s + p.itens.reduce((sum: number, i: any) => sum + i.preco * i.qtd, 0), 0).toFixed(2)}
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  {comanda?.aberta && (
                    <button
                      className="px-4 py-2 bg-red-600 text-white rounded-md shadow"
                      onClick={async () => {
                        if (!comanda?.id) return
                        await updateDoc(doc(db, 'comandas', comanda.id), { aberta: false, closedAt: serverTimestamp() })
                        // clear any local stored comanda for this mesa so new pedidos create a new comanda
                        try {
                          useStore.getState().clearComandaForMesa(comanda.mesaId)
                        } catch (e) {
                          // ignore
                        }
                        // clear UI state
                        setComandas([])
                        setComanda(null)
                        setComandaPedidos([])
                        setNumero('')
                        setMessage('Comanda fechada com sucesso')
                      }}
                    >
                      Fechar Comanda
                    </button>
                  )}
                </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
