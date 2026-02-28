"use client"
import React, { useState, useEffect } from 'react'
import { collection, addDoc, serverTimestamp, doc, getDoc, getDocs, query, orderBy } from 'firebase/firestore'
import { db } from '../../../src/lib/firebase'
import { ItemPedido, Pedido } from '../../../src/types'
import { useStore } from '../../../src/store/useStore'
import Button from '../../../src/components/Button'
import Card from '../../../src/components/Card'

type Props = { mesaId?: string }

export default function ClientMenu({ mesaId }: Props) {
	const resolvedMesaId = typeof mesaId === 'string' && mesaId ? mesaId : (typeof window !== 'undefined' ? window.location.pathname.split('/').pop() || '' : '')

	useEffect(() => {
		try {
			const stored = localStorage.getItem(`comanda:${resolvedMesaId}`)
			if (stored) {
				useStore.getState().setComanda(stored, resolvedMesaId)
			}
		} catch (e) {
			// ignore
		}
	}, [resolvedMesaId])

	const addToCart = useStore((s) => s.addToCart)
	const cart = useStore((s) => s.cart)
	const updateItemQty = useStore((s) => s.updateItemQty)
	const clearCart = useStore((s) => s.clearCart)
	const [pratos, setPratos] = useState<(ItemPedido & { descricao?: string; id?: string })[]>([])
	const [loadingPratos, setLoadingPratos] = useState(false)

	const fetchPratos = async () => {
		setLoadingPratos(true)
		try {
			const q = query(collection(db, 'produtos'), orderBy('nome'))
			const snap = await getDocs(q)
			const list: (ItemPedido & { descricao?: string; id?: string })[] = []
			snap.forEach((d) => {
				const data = d.data() as any
				list.push({ id: d.id, nome: data.nome || 'Sem nome', qtd: 1, preco: Number(data.preco || 0), descricao: data.descricao })
			})
			setPratos(list)
		} catch (e) {
			console.error('fetchPratos', e)
			setPratos([])
		} finally {
			setLoadingPratos(false)
		}
	}

	useEffect(() => {
		fetchPratos()
	}, [])

	const enviarPedido = async () => {
		if (cart.length === 0) return
		let comandaId = useStore.getState().currentComandaId
		if (comandaId) {
			try {
				const comandaRef = doc(db, 'comandas', comandaId)
				const comandaSnap = await getDoc(comandaRef)
				if (!comandaSnap.exists() || !comandaSnap.data()?.aberta) {
					comandaId = undefined as any
				}
			} catch (e) {
				comandaId = undefined as any
			}
		}

		if (!comandaId) {
			const cDoc = await addDoc(collection(db, 'comandas'), {
				mesaId: resolvedMesaId,
				aberta: true,
				createdAt: serverTimestamp(),
			})
			comandaId = cDoc.id
			useStore.getState().setComanda(comandaId, resolvedMesaId)
		}

		const pedido: Omit<Pedido, 'id'> = {
			mesaId: resolvedMesaId,
			comandaId,
			itens: cart,
			status: 'pendente',
			timestamp: serverTimestamp(),
		}
		await addDoc(collection(db, 'pedidos'), pedido)
		clearCart()
		alert('Pedido enviado!')
	}

	return (
		<div className="p-6 max-w-3xl mx-auto">
			<h1 className="text-2xl font-bold mb-4">Cardápio - Mesa {resolvedMesaId}</h1>
			<ul className="space-y-3">
				{pratos.map((p) => (
					<li key={p.id ?? p.nome} className="bg-white p-4 rounded shadow flex justify-between items-start">
						<div>
							<div className="font-semibold">{p.nome}</div>
							<div className="text-sm text-gray-600">R$ {p.preco.toFixed(2)}</div>
							{p.descricao && <div className="text-sm text-gray-500 mt-1">{p.descricao}</div>}
						</div>
						<div className="flex items-center">
							<Button onClick={() => addToCart({ nome: p.nome, qtd: 1, preco: p.preco })}>Adicionar</Button>
						</div>
					</li>
				))}
			</ul>

			<div className="mt-6">
				<h2 className="font-semibold">Comanda</h2>
				<Card>
					{cart.length === 0 ? (
						<div className="text-sm text-gray-500">Nenhum item</div>
					) : (
						<div className="space-y-2">
							{cart.map((it, idx) => (
								<div key={idx} className="flex items-center justify-between">
									<div className="flex items-center gap-3">
										<div className="flex items-center border rounded-md overflow-hidden">
											<button
												className="px-3 py-1 text-sm"
												onClick={() => {
													updateItemQty(it.nome, -1)
												}}
											>
												−
											</button>
											<div className="px-3 py-1 text-sm">{it.qtd}</div>
											<button
												className="px-3 py-1 text-sm"
												onClick={() => {
													addToCart({ ...it, qtd: 1 })
												}}
											>
												+
											</button>
										</div>
										<div className="text-sm">{it.nome}</div>
									</div>
									<div>R$ {(it.preco * it.qtd).toFixed(2)}</div>
								</div>
							))}
							<div className="flex justify-end">
								<Button onClick={enviarPedido}>Enviar Pedido</Button>
							</div>
						</div>
					)}
				</Card>
			</div>
		</div>
	)
}
