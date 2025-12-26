'use client'

import { useEffect, useState } from 'react'
import { Plus, Edit2, Trash2, Network, X } from 'lucide-react'
import Link from 'next/link'

interface NetworkType {
  id: string
  name: string
  subnet: string
  gateway: string | null
  description: string | null
  _count: { ipAddresses: number }
}

export default function NetworksPage() {
  const [networks, setNetworks] = useState<NetworkType[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNetwork, setEditingNetwork] = useState<NetworkType | null>(null)

  useEffect(() => {
    fetchNetworks()
  }, [])

  async function fetchNetworks() {
    try {
      const res = await fetch('/api/networks')
      const data = await res.json()
      setNetworks(data)
    } catch (error) {
      console.error('Failed to fetch networks:', error)
    } finally {
      setLoading(false)
    }
  }

  async function deleteNetwork(id: string) {
    if (!confirm('이 네트워크와 모든 IP 정보가 삭제됩니다.')) return
    try {
      await fetch(`/api/networks/${id}`, { method: 'DELETE' })
      fetchNetworks()
    } catch (error) {
      console.error('Failed to delete network:', error)
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[14px] font-medium text-white tracking-[-0.01em]">네트워크</h1>
        <button
          onClick={() => { setEditingNetwork(null); setShowModal(true) }}
          className="inline-flex h-8 items-center gap-1.5 px-3 text-[13px] bg-white text-black font-medium rounded-md hover:bg-[#eee]"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          추가
        </button>
      </div>

      <div className="border border-[#333] rounded-lg overflow-hidden">
        {loading ? (
          <div className="h-32 flex items-center justify-center text-[13px] text-[#666]">로딩 중...</div>
        ) : networks.length === 0 ? (
          <div className="py-12 text-center">
            <Network className="w-8 h-8 mx-auto mb-3 text-[#444]" strokeWidth={1} />
            <p className="text-[13px] text-[#666] mb-4">등록된 네트워크가 없습니다</p>
            <Link href="/import" className="inline-flex h-8 items-center px-3 text-[13px] bg-white text-black rounded-md hover:bg-[#eee]">
              가져오기
            </Link>
          </div>
        ) : (
          <div>
            <div className="h-10 flex items-center px-3 bg-[#111] border-b border-[#333]">
              <span className="text-[11px] text-[#888]">네트워크 목록</span>
            </div>
            {networks.map((network, i) => (
              <div
                key={network.id}
                className={`flex justify-between items-center h-14 px-3 hover:bg-[#111] ${i !== networks.length - 1 ? 'border-b border-[#222]' : ''
                  }`}
              >
                <div>
                  <p className="text-[13px] text-white">{network.name}</p>
                  <p className="text-[11px] text-[#666] font-mono">{network.subnet}</p>
                </div>
                <div className="flex items-center gap-4">
                  <Link href={`/ip?network=${network.id}`} className="text-center min-w-[40px]">
                    <p className="text-[14px] text-white tabular-nums">{network._count.ipAddresses}</p>
                    <p className="text-[10px] text-[#666]">IPs</p>
                  </Link>
                  <div className="flex">
                    <button
                      onClick={() => { setEditingNetwork(network); setShowModal(true) }}
                      className="p-1.5 text-[#666] hover:text-white"
                    >
                      <Edit2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      onClick={() => deleteNetwork(network.id)}
                      className="p-1.5 text-[#666] hover:text-[#ee0000]"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <NetworkModal
          network={editingNetwork}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchNetworks() }}
        />
      )}
    </div>
  )
}

function NetworkModal({ network, onClose, onSave }: { network: NetworkType | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    name: network?.name || '',
    subnet: network?.subnet || '',
    gateway: network?.gateway || '',
    description: network?.description || '',
  })
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      if (network) {
        await fetch(`/api/networks/${network.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      } else {
        const ips = generateIps(form.subnet)
        await fetch('/api/networks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, ips }) })
      }
      onSave()
    } catch (error) {
      console.error('Failed to save network:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-[#111] border border-[#333] rounded-lg w-full max-w-sm shadow-2xl">
        <div className="flex justify-between items-center h-12 px-4 border-b border-[#333]">
          <span className="text-[13px] font-medium text-white">{network ? '네트워크 수정' : '네트워크 추가'}</span>
          <button onClick={onClose} className="text-[#666] hover:text-white">
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3">
          <Field label="이름" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
          <Field label="서브넷" value={form.subnet} onChange={(v) => setForm({ ...form, subnet: v })} placeholder="192.168.0.0/24" required />
          <Field label="게이트웨이" value={form.gateway} onChange={(v) => setForm({ ...form, gateway: v })} placeholder="192.168.0.1" />
          <Field label="설명" value={form.description} onChange={(v) => setForm({ ...form, description: v })} textarea />

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="h-8 px-3 text-[13px] text-[#888] border border-[#333] rounded-md hover:bg-[#222]">
              취소
            </button>
            <button type="submit" disabled={saving} className="h-8 px-3 text-[13px] bg-white text-black font-medium rounded-md hover:bg-[#eee] disabled:opacity-50">
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, required, textarea }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean; textarea?: boolean }) {
  const className = "w-full h-8 px-2 text-[13px] border border-[#333] rounded-md bg-black text-white focus:outline-none focus:border-[#666]"
  return (
    <div>
      <label className="block text-[11px] text-[#666] mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={className + " h-auto py-1.5"} rows={2} />
      ) : (
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} required={required} className={className} />
      )}
    </div>
  )
}

function generateIps(subnet: string) {
  try {
    const [ip, cidrStr] = subnet.split('/')
    const cidr = parseInt(cidrStr, 10)
    if (!ip || isNaN(cidr)) return []

    const parts = ip.split('.').map(Number)
    if (parts.length !== 4 || parts.some(p => isNaN(p) || p < 0 || p > 255)) return []

    const ipNum = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
    const mask = (~((1 << (32 - cidr)) - 1)) >>> 0

    const network = (ipNum & mask) >>> 0
    const broadcast = (network | (~mask >>> 0)) >>> 0

    const ips = []
    for (let i = network + 1; i < broadcast; i++) {
      const p1 = (i >>> 24) & 255
      const p2 = (i >>> 16) & 255
      const p3 = (i >>> 8) & 255
      const p4 = i & 255
      ips.push(`${p1}.${p2}.${p3}.${p4}`)
    }
    return ips
  } catch {
    return []
  }
}