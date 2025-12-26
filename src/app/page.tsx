import { prisma } from '@/lib/prisma'
import { Server, Network, CheckCircle, Circle } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

async function getStats() {
  try {
    const [networkCount, totalIPs, usedIPs] = await Promise.all([
      prisma.network.count(),
      prisma.ipAddress.count(),
      prisma.ipAddress.count({ where: { isUsed: true } }),
    ])
    return { networkCount, totalIPs, usedIPs, availableIPs: totalIPs - usedIPs }
  } catch {
    return { networkCount: 0, totalIPs: 0, usedIPs: 0, availableIPs: 0 }
  }
}

async function getRecentNetworks() {
  try {
    return await prisma.network.findMany({
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { ipAddresses: true } },
      },
    })
  } catch {
    return []
  }
}

export default async function Dashboard() {
  const stats = await getStats()
  const networks = await getRecentNetworks()

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-[14px] font-medium text-white mb-6 tracking-[-0.01em]">대시보드</h1>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <StatCard title="네트워크" value={stats.networkCount} icon={<Network className="w-[14px] h-[14px]" strokeWidth={1.5} />} />
        <StatCard title="전체 IP" value={stats.totalIPs} icon={<Server className="w-[14px] h-[14px]" strokeWidth={1.5} />} />
        <StatCard title="사용중" value={stats.usedIPs} icon={<CheckCircle className="w-[14px] h-[14px]" strokeWidth={1.5} />} />
        <StatCard title="미사용" value={stats.availableIPs} icon={<Circle className="w-[14px] h-[14px]" strokeWidth={1.5} />} />
      </div>

      {/* Networks */}
      <div className="border border-[#333] rounded-lg overflow-hidden">
        <div className="flex justify-between items-center h-10 px-3 bg-[#111] border-b border-[#333]">
          <span className="text-[12px] text-[#888]">네트워크</span>
          <Link href="/networks" className="text-[12px] text-[#888] hover:text-white">
            전체 보기
          </Link>
        </div>

        {networks.length === 0 ? (
          <div className="py-12 text-center">
            <Network className="w-8 h-8 mx-auto mb-3 text-[#444]" strokeWidth={1} />
            <p className="text-[13px] text-[#666] mb-4">등록된 네트워크가 없습니다</p>
            <Link
              href="/import"
              className="inline-flex h-8 items-center px-3 text-[13px] bg-white text-black rounded-md hover:bg-[#eee]"
            >
              가져오기
            </Link>
          </div>
        ) : (
          <div>
            {networks.map((network, i) => (
              <Link
                key={network.id}
                href={`/ip?network=${network.id}`}
                className={`flex justify-between items-center h-12 px-3 hover:bg-[#111] ${
                  i !== networks.length - 1 ? 'border-b border-[#333]' : ''
                }`}
              >
                <div>
                  <p className="text-[13px] text-white">{network.name}</p>
                  <p className="text-[11px] text-[#666] font-mono">{network.subnet}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] text-white tabular-nums">{network._count.ipAddresses}</p>
                  <p className="text-[11px] text-[#666]">IPs</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string
  value: number
  icon: React.ReactNode
}) {
  return (
    <div className="border border-[#333] rounded-lg p-3">
      <div className="flex items-center gap-1.5 text-[#666] mb-1.5">
        {icon}
        <span className="text-[11px]">{title}</span>
      </div>
      <p className="text-[20px] font-medium text-white tabular-nums tracking-tight">{value.toLocaleString()}</p>
    </div>
  )
}
