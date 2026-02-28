'use client'
import React, { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot, updateDoc, doc } from 'firebase/firestore'
import { db } from '../../src/lib/firebase'
import OrderList from '../../src/components/OrderList'
import { Pedido } from '../../src/types'

export default function CozinhaPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])

  useEffect(() => {
    const q = query(collection(db, 'pedidos'), where('status', 'in', ['pendente', 'preparando']))
    const unsub = onSnapshot(q, (snap) => {
      const arr: Pedido[] = []
      snap.forEach((docSnap) => {
        arr.push({ id: docSnap.id, ...(docSnap.data() as any) })
      })
      setPedidos(arr)
    })
    return () => unsub()
  }, [])

  const handleUpdate = async (id: string, status: Pedido['status']) => {
    const ref = doc(db, 'pedidos', id)
    await updateDoc(ref, { status })
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Cozinha - Produção</h1>
  <OrderList pedidos={pedidos} onUpdate={handleUpdate} showEntregue={false} prontoRequiresPreparando={true} />
    </div>
  )
}
