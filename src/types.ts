export type TipoUsuario = 'cliente' | 'cozinha' | 'garcom' | 'caixa'

export type Mesa = {
  id: string
  numero: number
  ativa?: boolean
}

export type ItemPedido = {
  nome: string
  qtd: number
  preco: number
}

export type Pedido = {
  id?: string
  mesaId: string
  comandaId?: string
  itens: ItemPedido[]
  status: 'pendente' | 'preparando' | 'pronto' | 'entregue'
  timestamp: any
}

export type Comanda = {
  id?: string
  mesaId: string
  aberta: boolean
  createdAt: any
  closedAt?: any
}

export type Usuario = {
  id: string
  nome: string
  tipoUsuario: TipoUsuario
}
