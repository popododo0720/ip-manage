'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, Edit2, Trash2, X } from 'lucide-react'

interface Network {
  id: string
  name: string
  subnet: string
}

interface IpAddress {
  id: string
  ip: string
  category: string | null
  description: string | null
  accessMethod: string | null
  username: string | null
  password: string | null
  webUrl: string | null
  webUsername: string | null
  webPassword: string | null
  note: string | null
  isUsed: boolean
  networkId: string
  network: Network
}

export default function IpManagementPage() {
  return (
    <Suspense fallback={<div className="p-6 text-[13px] text-[#666]">로딩 중...</div>}>
      <IpManagementContent />
    </Suspense>
  )
}

function IpManagementContent() {
  const searchParams = useSearchParams()
  const networkId = searchParams.get('network')

  const [ips, setIps] = useState<IpAddress[]>([])
  const [networks, setNetworks] = useState<Network[]>([])
  const [selectedNetwork, setSelectedNetwork] = useState<string>(networkId || '')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingIp, setEditingIp] = useState<IpAddress | null>(null)

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    fetchNetworks()
  }, [])

  useEffect(() => {
    if (selectedNetwork) fetchIps()
  }, [selectedNetwork, search, page, pageSize])

  useEffect(() => {
    setPage(1)
  }, [selectedNetwork, search, pageSize])

  async function fetchNetworks() {
    try {
      const res = await fetch('/api/networks')
      const data = await res.json()
      setNetworks(data)
      if (data.length > 0 && !selectedNetwork) {
        setSelectedNetwork(data[0].id)
      }
    } catch (error) {
      console.error('Failed to fetch networks:', error)
    }
  }

  async function fetchIps() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedNetwork) params.set('networkId', selectedNetwork)
      if (search) params.set('search', search)

      params.set('page', String(page))
      params.set('pageSize', String(pageSize))

      const res = await fetch(`/api/ip?${params}`)
      const data = await res.json()

      setIps(data.items)
      setTotal(data.total)
    } catch (error) {
      console.error('Failed to fetch IPs:', error)
    } finally {
      setLoading(false)
    }
  }

  async function updateIp(ip: IpAddress) {
    try {
      await fetch(`/api/ip/${ip.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ip),
      })
      setEditingIp(null)
      fetchIps()
    } catch (error) {
      console.error('Failed to update IP:', error)
    }
  }

  async function deleteIp(id: string) {
    if (!confirm('정말 삭제하시겠습니까?')) return
    try {
      await fetch(`/api/ip/${id}`, { method: 'DELETE' })
      fetchIps()
    } catch (error) {
      console.error('Failed to delete IP:', error)
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-[14px] font-medium text-white mb-6 tracking-[-0.01em]">IP 관리</h1>

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        <select
          value={selectedNetwork}
          onChange={(e) => setSelectedNetwork(e.target.value)}
          className="h-8 px-2 text-[13px] border border-[#333] rounded-md bg-black text-white focus:outline-none focus:border-[#666]"
        >
          <option value="">네트워크 선택</option>
          {networks.map((network) => (
            <option key={network.id} value={network.id}>
              {network.name} ({network.subnet})
            </option>
          ))}
        </select>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-[#666]" strokeWidth={1.5} />
          <input
            type="text"
            placeholder="검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-7 pr-2 text-[13px] border border-[#333] rounded-md bg-black text-white placeholder-[#666] focus:outline-none focus:border-[#666]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border border-[#333] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-fixed">
            <colgroup>
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[10%]" />
              <col className="w-[25%]" />
              <col className="w-[25%]" />
              <col className="w-[5%]" />
              <col className="w-[5%]" />
            </colgroup>
            <thead>
              <tr className="h-10 bg-[#111] border-b border-[#333]">
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[10%]">IP</th>
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[10%]">구분</th>
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[10%]">상세</th>
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[10%]">접속정보</th>
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[25%]">웹접속</th>
                <th className="px-3 text-left text-[11px] font-medium text-[#888] w-[25%]">비고</th>
                <th className="px-3 text-center text-[11px] font-medium text-[#888] w-[5%]"></th>
                <th className="px-3 text-right text-[11px] font-medium text-[#888] w-[5%]"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center text-[13px] text-[#666]">로딩 중...</td>
                </tr>
              ) : ips.length === 0 ? (
                <tr>
                  <td colSpan={8} className="h-32 text-center text-[13px] text-[#666]">
                    {selectedNetwork ? 'IP가 없습니다' : '네트워크를 선택하세요'}
                  </td>
                </tr>
              ) : (
                ips.map((ip, i) => (
                  <tr
                    key={ip.id}
                    className={`h-11 hover:bg-[#111] ${!ip.isUsed ? 'opacity-40' : ''} ${i !== ips.length - 1 ? 'border-b border-[#222]' : ''
                      }`}
                  >
                    <td className="px-3 font-mono text-[13px] text-white">{ip.ip}</td>
                    <td className="px-3 text-[13px] text-[#999]">{ip.category || '-'}</td>
                    <td className="px-3 text-[13px] text-[#999] truncate">{ip.description || '-'}</td>
                    <td className="px-3 text-[11px] text-[#666]">
                      {ip.accessMethod && <div>{ip.accessMethod}</div>}
                      {(ip.username || ip.password) && <div>{ip.username} {ip.password}</div>}
                    </td>
                    <td className="px-3 text-[11px]">
                      {ip.webUrl && (
                        <a href={ip.webUrl} target="_blank" rel="noopener noreferrer" className="text-[#0070f3] hover:underline block truncate">
                          {ip.webUrl}
                        </a>
                      )}
                      {(ip.webUsername || ip.webPassword) && <div className="text-[#666]">{ip.webUsername} {ip.webPassword}</div>}
                    </td>
                    <td className="px-3 text-[11px] text-[#666] truncate">{ip.note || '-'}</td>
                    <td className="px-3 text-center">
                      <span className={`inline-block w-1.5 h-1.5 rounded-full ${ip.isUsed ? 'bg-[#0070f3]' : 'bg-[#444]'}`} />
                    </td>
                    <td className="px-3 text-right">
                      <button onClick={() => setEditingIp(ip)} className="p-1 text-[#666] hover:text-white">
                        <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      <button onClick={() => deleteIp(ip.id)} className="p-1 text-[#666] hover:text-[#ee0000] ml-0.5">
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 페이징 컨트롤 */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-2 text-[12px] text-[#888]">
          <span>표시 개수</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-7 px-2 border border-[#333] bg-black rounded-md"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="px-2 h-7 text-[12px] border border-[#333] rounded disabled:opacity-40"
          >
            이전
          </button>

          <span className="px-2 text-[12px] text-[#666]">
            {page} / {Math.max(1, Math.ceil(total / pageSize))}
          </span>

          <button
            disabled={page >= Math.ceil(total / pageSize)}
            onClick={() => setPage(p => p + 1)}
            className="px-2 h-7 text-[12px] border border-[#333] rounded disabled:opacity-40"
          >
            다음
          </button>
        </div>
      </div>

      {editingIp && <EditModal ip={editingIp} onClose={() => setEditingIp(null)} onSave={updateIp} />}
    </div>
  )
}

function EditModal({ ip, onClose, onSave }: { ip: IpAddress; onClose: () => void; onSave: (ip: IpAddress) => void }) {
  const [form, setForm] = useState(ip)

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#111] border border-[#333] rounded-lg w-full max-w-lg shadow-2xl">
        <div className="flex justify-between items-center h-12 px-4 border-b border-[#333]">
          <span className="text-[13px] font-medium text-white font-mono">{ip.ip}</span>
          <button onClick={onClose} className="text-[#666] hover:text-white">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="구분" value={form.category || ''} onChange={(v) => setForm({ ...form, category: v })} />
            <Field label="상세" value={form.description || ''} onChange={(v) => setForm({ ...form, description: v })} />
          </div>
          <Field label="접속방법" value={form.accessMethod || ''} onChange={(v) => setForm({ ...form, accessMethod: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="계정" value={form.username || ''} onChange={(v) => setForm({ ...form, username: v })} />
            <Field label="패스워드" value={form.password || ''} onChange={(v) => setForm({ ...form, password: v })} />
          </div>
          <Field label="웹접속 URL" value={form.webUrl || ''} onChange={(v) => setForm({ ...form, webUrl: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Field label="웹계정" value={form.webUsername || ''} onChange={(v) => setForm({ ...form, webUsername: v })} />
            <Field label="웹패스워드" value={form.webPassword || ''} onChange={(v) => setForm({ ...form, webPassword: v })} />
          </div>
          <Field label="비고" value={form.note || ''} onChange={(v) => setForm({ ...form, note: v })} textarea />
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isUsed}
              onChange={(e) => setForm({ ...form, isUsed: e.target.checked })}
              className="w-4 h-4 rounded border-[#444] bg-black accent-[#0070f3]"
            />
            <span className="text-[13px] text-[#999]">사용중</span>
          </label>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#333]">
          <button onClick={onClose} className="h-8 px-3 text-[13px] text-[#888] border border-[#333] rounded-md hover:bg-[#222]">
            취소
          </button>
          <button onClick={() => onSave(form)} className="h-8 px-3 text-[13px] bg-white text-black font-medium rounded-md hover:bg-[#eee]">
            저장
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, textarea }: { label: string; value: string; onChange: (v: string) => void; textarea?: boolean }) {
  const className = "w-full h-8 px-2 text-[13px] border border-[#333] rounded-md bg-black text-white focus:outline-none focus:border-[#666]"
  return (
    <div>
      <label className="block text-[11px] text-[#666] mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={2} className={className + " h-auto py-1.5"} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className={className} />
      )}
    </div>
  )
}
