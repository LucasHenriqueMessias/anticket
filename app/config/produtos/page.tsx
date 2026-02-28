"use client"
import React, { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { db } from '../../../src/lib/firebase'

type Produto = {
  id?: string
  nome: string
  preco: number
  descricao?: string
}

export default function ProdutosPage() {
  const [nome, setNome] = useState('')
  const [preco, setPreco] = useState<string>('')
  const [descricao, setDescricao] = useState('')
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProdutos = async () => {
    setLoading(true)
    try {
      const q = query(collection(db, 'produtos'), orderBy('nome'))
      const snap = await getDocs(q)
      const rows: Produto[] = []
      snap.forEach((d) => rows.push({ id: d.id, ...(d.data() as any) }))
      setProdutos(rows)
    } catch (err: any) {
      console.error('fetch produtos', err)
      setError(err.message || String(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProdutos()
  }, [])

  // Price input: calculator-style mask (typing digits builds cents)
  const formatPrecoFromDigits = (digits: string) => {
    if (!digits) return ''
    const cents = parseInt(digits, 10)
    const value = cents / 100
    return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const handlePrecoChange = (raw: string) => {
    // allow paste of formatted values or typing digits; normalize to digits only
    const digits = raw.replace(/\D/g, '')
    // avoid leading zeros nonsense: keep as-is so user can build values
    setPreco(formatPrecoFromDigits(digits))
  }

  const handleAdd = async () => {
    setError(null)
    const n = nome.trim()
    // parse preco string like '1.234,56' -> 1234.56
    const numeric = preco ? parseFloat(preco.replace(/\./g, '').replace(',', '.')) : NaN
    if (!n || Number.isNaN(numeric)) {
      setError('Nome e preço válidos são obrigatórios')
      return
    }

    try {
      if (editingId) {
        // update existing
        const ref = doc(db, 'produtos', editingId)
        await updateDoc(ref, {
          nome: n,
          preco: Math.round(numeric * 100) / 100,
          descricao: descricao.trim(),
          updatedAt: new Date(),
        })
      } else {
        await addDoc(collection(db, 'produtos'), {
          nome: n,
          preco: Math.round(numeric * 100) / 100,
          descricao: descricao.trim(),
          createdAt: new Date(),
        })
      }
      setNome('')
      setPreco('')
      setDescricao('')
      setEditingId(null)
      fetchProdutos()
    } catch (err: any) {
      console.error('save produto', err)
      setError(err.message || String(err))
    }
  }

  const handleDelete = async (id?: string) => {
    if (!id) return
    try {
      await deleteDoc(doc(db, 'produtos', id))
      fetchProdutos()
    } catch (err: any) {
      console.error('delete produto', err)
      setError(err.message || String(err))
    }
  }

  const handleEdit = (p: Produto) => {
    setEditingId(p.id ?? null)
    setNome(p.nome)
    // format preco number to pt-BR string
    const formatted = Number(p.preco).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    setPreco(formatted)
    setDescricao(p.descricao ?? '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setNome('')
    setPreco('')
    setDescricao('')
    setError(null)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Cadastro de Produtos</h1>

      <div className="bg-white p-4 rounded shadow space-y-3">
        <div>
          <label className="block text-sm font-medium">Nome</label>
          <input className="border p-2 rounded w-full" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium">Preço (use vírgula para centavos — máscara estilo calculadora)</label>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="0,00"
            className="border p-2 rounded w-40"
            value={preco}
            onChange={(e) => handlePrecoChange(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Descrição (opcional)</label>
          <textarea className="border p-2 rounded w-full" rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </div>

        <div className="flex gap-2">
          <button className="px-4 py-2 bg-teal-600 text-white rounded" onClick={handleAdd}>{editingId ? 'Salvar alterações' : 'Adicionar'}</button>
          <button
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded"
            onClick={() => {
              if (editingId) {
                handleCancelEdit()
              } else {
                setNome(''); setPreco(''); setDescricao('')
              }
            }}
          >
            {editingId ? 'Cancelar' : 'Limpar'}
          </button>
        </div>

        {error && <div className="text-sm text-red-600">{error}</div>}
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-medium mb-2">Produtos cadastrados</h2>
        {loading && <div className="text-sm text-gray-600">Carregando...</div>}
        {!loading && produtos.length === 0 && <div className="text-sm text-gray-600">Nenhum produto cadastrado ainda.</div>}

        <ul className="space-y-2 mt-2">
          {produtos.map((p) => (
            <li key={p.id} className="flex items-center justify-between bg-white p-3 rounded shadow">
              <div>
                <div className="font-medium">{p.nome}</div>
                <div className="text-sm text-gray-600">R$ {Number(p.preco).toFixed(2)}</div>
                {p.descricao && <div className="text-sm text-gray-500">{p.descricao}</div>}
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-sm bg-yellow-100 text-yellow-800 rounded" onClick={() => handleEdit(p)}>Editar</button>
                <button className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded" onClick={() => handleDelete(p.id)}>Remover</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
