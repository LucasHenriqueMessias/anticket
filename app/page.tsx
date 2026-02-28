import Link from 'next/link'

export default function Home() {
  const firebaseProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? '—'

  return (
    <div className="min-h-screen bg-zinc-50 p-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">anticket</h1>
          <p className="text-gray-600">Controle de pedidos para bares e restaurantes</p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/menu/1" className="block rounded-lg border bg-white p-4 shadow hover:shadow-md">
            <h2 className="text-lg font-semibold">Cliente — Cardápio</h2>
            <p className="text-sm text-gray-600">Acesse via QR code (ex: /menu/1) e envie pedidos.</p>
          </Link>

          <Link href="/cozinha" className="block rounded-lg border bg-white p-4 shadow hover:shadow-md">
            <h2 className="text-lg font-semibold">Cozinha</h2>
            <p className="text-sm text-gray-600">Veja pedidos pendentes e atualize status para preparando/pronto.</p>
          </Link>

          <Link href="/garcom" className="block rounded-lg border bg-white p-4 shadow hover:shadow-md">
            <h2 className="text-lg font-semibold">Garçom</h2>
            <p className="text-sm text-gray-600">Liste pedidos prontos e confirme entrega ao cliente.</p>
          </Link>

          <Link href="/caixa" className="block rounded-lg border bg-white p-4 shadow hover:shadow-md">
            <h2 className="text-lg font-semibold">Caixa</h2>
            <p className="text-sm text-gray-600">Busque comandas por número de mesa e finalize pagamento.</p>
          </Link>
        </section>

        <section className="mt-8 bg-white p-4 rounded shadow">
          <h3 className="font-medium">Configurações</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/config/imprimir-qrcode" className="inline-block px-3 py-2 bg-teal-600 text-white rounded text-sm">Imprimir QR Code</Link>
            <Link href="/config/produtos" className="inline-block px-3 py-2 bg-gray-100 text-gray-800 rounded text-sm border">Gerenciar Produtos</Link>
          </div>
        </section>

       </div>
    </div>
  )
}
