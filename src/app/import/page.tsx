'use client'

import { useState, useRef } from 'react'
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function ImportPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [networkName, setNetworkName] = useState('')
  const [subnet, setSubnet] = useState('192.168.0.0/24')
  const [importing, setImporting] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string; networkId?: string } | null>(null)

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setNetworkName(selectedFile.name.replace(/\.xlsx?$/i, ''))
    }
  }

  async function handleImport() {
    if (!file || !networkName || !subnet) return
    setImporting(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('networkName', networkName)
      formData.append('subnet', subnet)

      const res = await fetch('/api/import', { method: 'POST', body: formData })
      const data = await res.json()

      if (res.ok) {
        setResult({ success: true, message: `${data.importedCount}개의 IP를 가져왔습니다`, networkId: data.networkId })
      } else {
        setResult({ success: false, message: data.error || '가져오기 실패' })
      }
    } catch {
      setResult({ success: false, message: '네트워크 오류' })
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-[14px] font-medium text-white mb-6 tracking-[-0.01em]">가져오기</h1>

      <div className="max-w-md mx-auto">
        {/* Format hint */}
        <div className="border border-[#333] rounded-lg p-3 mb-4">
          <p className="text-[11px] text-[#666] mb-2">엑셀 컬럼 순서</p>
          <div className="flex flex-wrap gap-1 font-mono text-[10px]">
            {['구분', '상세', 'IP', '접속방법', '계정', 'PW', '웹접속', '웹계정', '웹PW', '비고'].map((col, i) => (
              <span key={col} className={`px-1.5 py-0.5 rounded ${i === 2 ? 'bg-[#0070f3]/20 text-[#0070f3]' : 'bg-[#222] text-[#888]'}`}>
                {col}
              </span>
            ))}
          </div>
        </div>

        {/* Upload area */}
        <div className="border border-[#333] rounded-lg p-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border border-dashed rounded-md p-6 text-center cursor-pointer mb-4 ${
              file ? 'border-[#0070f3] bg-[#0070f3]/5' : 'border-[#444] hover:border-[#666]'
            }`}
          >
            {file ? (
              <div className="flex items-center justify-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#0070f3]" strokeWidth={1.5} />
                <div className="text-left">
                  <p className="text-[13px] text-white">{file.name}</p>
                  <p className="text-[11px] text-[#666]">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
            ) : (
              <>
                <Upload className="w-6 h-6 mx-auto mb-2 text-[#666]" strokeWidth={1.5} />
                <p className="text-[13px] text-[#888]">엑셀 파일 선택</p>
                <p className="text-[11px] text-[#666]">.xlsx, .xls</p>
              </>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" onChange={handleFileChange} className="hidden" />

          <div className="space-y-3 mb-4">
            <div>
              <label className="block text-[11px] text-[#666] mb-1">네트워크 이름</label>
              <input
                type="text"
                value={networkName}
                onChange={(e) => setNetworkName(e.target.value)}
                placeholder="연구소 메인"
                className="w-full h-8 px-2 text-[13px] border border-[#333] rounded-md bg-black text-white focus:outline-none focus:border-[#666]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#666] mb-1">서브넷</label>
              <input
                type="text"
                value={subnet}
                onChange={(e) => setSubnet(e.target.value)}
                placeholder="192.168.0.0/24"
                className="w-full h-8 px-2 text-[13px] border border-[#333] rounded-md bg-black text-white focus:outline-none focus:border-[#666]"
              />
            </div>
          </div>

          {result && (
            <div className={`flex items-start gap-2 p-3 rounded-md mb-4 text-[13px] ${
              result.success ? 'bg-[#0070f3]/10 text-[#0070f3] border border-[#0070f3]/30' : 'bg-[#ee0000]/10 text-[#ee0000] border border-[#ee0000]/30'
            }`}>
              {result.success ? <CheckCircle className="w-4 h-4 mt-0.5" strokeWidth={1.5} /> : <AlertCircle className="w-4 h-4 mt-0.5" strokeWidth={1.5} />}
              <div>
                <p>{result.message}</p>
                {result.success && result.networkId && (
                  <button onClick={() => router.push(`/ip?network=${result.networkId}`)} className="text-[12px] mt-1 hover:underline">
                    IP 목록 보기
                  </button>
                )}
              </div>
            </div>
          )}

          <button
            onClick={handleImport}
            disabled={!file || !networkName || !subnet || importing}
            className="w-full h-9 text-[13px] bg-white text-black font-medium rounded-md hover:bg-[#eee] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {importing ? '가져오는 중...' : '가져오기'}
          </button>
        </div>
      </div>
    </div>
  )
}
