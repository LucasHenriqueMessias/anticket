import ClientMenu from './ClientMenu'

export async function generateStaticParams() {
  // Pre-render mesas 1..20
  const mesas = Array.from({ length: 20 }, (_, i) => ({ mesaId: String(i + 1) }))
  return mesas
}

export default function Page({ params }: { params: { mesaId: string } }) {
  const { mesaId } = params
  return <ClientMenu mesaId={mesaId} />
}
