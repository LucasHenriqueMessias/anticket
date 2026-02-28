'use client'
import React from 'react'
import { Pedido } from '../types'

type Props = {
  pedidos: Pedido[]
  onUpdate?: (id: string, status: Pedido['status']) => void
  // show the "Entregue" button (default true). Set to false for kitchen view.
  showEntregue?: boolean
  // when true, only show "Pronto" if the current status is exactly 'preparando'
  prontoRequiresPreparando?: boolean
  // control whether the "Preparando" button is shown (default true)
  showPreparando?: boolean
}

export const OrderList: React.FC<Props> = ({ pedidos, onUpdate, showEntregue = true, prontoRequiresPreparando = false, showPreparando = true }) => {
  return (
    <div className="space-y-4">
      {pedidos.map((p) => (
        <div key={p.id} className="p-4 bg-white rounded shadow">
          <div className="flex justify-between">
            <div>
              <div className="font-semibold">Mesa: {p.mesaId}</div>
              <div className="text-sm text-gray-600">Status: {p.status}</div>
            </div>
            <div className="text-sm text-gray-500">{new Date(p.timestamp?.toDate?.() ?? Date.now()).toLocaleString()}</div>
          </div>
          <div className="mt-2">
            {p.itens.map((it, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <div>
                  {it.qtd}x {it.nome}
                </div>
                <div>R$ {it.preco.toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            {onUpdate && (
              <>
                {showPreparando && p.status !== 'preparando' && (
                  <button
                    className="px-3 py-1 bg-yellow-400 rounded"
                    onClick={() => p.id && onUpdate(p.id, 'preparando')}
                  >
                    Preparando
                  </button>
                )}

                {/* "Pronto" behavior: by default keep previous behavior (show unless already 'pronto').
                    If prontoRequiresPreparando is true, only show "Pronto" when status === 'preparando'. */}
                {(
                  prontoRequiresPreparando ? p.status === 'preparando' : p.status !== 'pronto'
                ) && (
                  <button className="px-3 py-1 bg-green-500 text-white rounded" onClick={() => p.id && onUpdate(p.id, 'pronto')}>
                    Pronto
                  </button>
                )}

                {/* Entregue button can be hidden by setting showEntregue={false} */}
                {showEntregue && p.status !== 'entregue' && (
                  <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={() => p.id && onUpdate(p.id, 'entregue')}>
                    Entregue
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default OrderList
