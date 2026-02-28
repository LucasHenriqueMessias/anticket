import { create } from 'zustand'
import { ItemPedido, Usuario } from '../types'

type State = {
  cart: ItemPedido[]
  addToCart: (item: ItemPedido) => void
  updateItemQty: (nome: string, delta: number) => void
  removeItem: (nome: string) => void
  clearCart: () => void
  currentUser?: Usuario | null
  setUser: (u: Usuario | null) => void
  // current comanda id for the open session (per table stored in localStorage)
  currentComandaId?: string | null
  setComanda: (comandaId: string | null, mesaId?: string) => void
  clearComandaForMesa: (mesaId: string) => void
}

export const useStore = create<State>((set) => ({
  cart: [],
  addToCart: (item) =>
    set((state) => {
      const existing = state.cart.find((i) => i.nome === item.nome)
      if (existing) {
        return {
          cart: state.cart.map((i) => (i.nome === item.nome ? { ...i, qtd: i.qtd + item.qtd } : i)),
        }
      }
      return { cart: [...state.cart, item] }
    }),
  updateItemQty: (nome, delta) =>
    set((state) => {
      const updated = state.cart
        .map((i) => (i.nome === nome ? { ...i, qtd: Math.max(0, i.qtd + delta) } : i))
        .filter((i) => i.qtd > 0)
      return { cart: updated }
    }),
  removeItem: (nome) =>
    set((state) => ({ cart: state.cart.filter((i) => i.nome !== nome) })),
  clearCart: () => set({ cart: [] }),
  currentUser: null,
  setUser: (u) => set({ currentUser: u }),
  currentComandaId: null,
  setComanda: (comandaId, mesaId) =>
    set(() => {
      try {
        if (mesaId) {
          if (comandaId) localStorage.setItem(`comanda:${mesaId}`, comandaId)
          else localStorage.removeItem(`comanda:${mesaId}`)
        }
      } catch (e) {
        // ignore
      }
      return { currentComandaId: comandaId }
    }),
  clearComandaForMesa: (mesaId) =>
    set(() => {
      try {
        localStorage.removeItem(`comanda:${mesaId}`)
      } catch (e) {}
      return { currentComandaId: null }
    }),
}))

export default useStore
