
import { useEffect, useState } from 'react'
import './App.css'

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error'

const PLC_IP = '192.168.1.166'

function isValidIPv4(ip: string): boolean {
  const parts = ip.split('.')

  if (parts.length !== 4) return false

  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false

    const number = Number(part)
    return number >= 0 && number <= 255
  })
}

function App() {
  const [ipAddress, setIpAddress] = useState(PLC_IP)
  const [status, setStatus] = useState<ConnectionStatus>('idle')
  const [message, setMessage] = useState('')
  const [latency, setLatency] = useState<number | null>(null)
  const [loopCount, setLoopCount] = useState(0)

  // PLC online olduğunda döngü sayacını başlat.
  useEffect(() => {
    if (status !== 'connected') return

    const interval = window.setInterval(() => {
      setLoopCount((previous) => previous + 1)
    }, 1000)

    // Bağlantı değiştiğinde veya component kaldırıldığında interval temizlenir.
    return () => window.clearInterval(interval)
  }, [status])

  const handleConnect = async () => {
    const targetIP = ipAddress.trim()

    // Boş IP kontrolü
    if (!targetIP) {
      setStatus('error')
      setMessage('Lütfen bir IP adresi girin.')
      setLatency(null)
      return
    }

    // IPv4 format kontrolü
    if (!isValidIPv4(targetIP)) {
      setStatus('error')
      setMessage('Geçersiz IP adresi. Örnek: 192.168.1.166')
      setLatency(null)
      return
    }

    // Bağlantı işlemini başlat
    setStatus('connecting')
    setMessage('PLC bağlantısı kuruluyor...')
    setLatency(null)
    setLoopCount(0)

    // Simüle edilen yanıt süresini ölç
    const startTime = performance.now()
    const simulatedDelay = 100 + Math.random() * 100

    await new Promise((resolve) =>
      window.setTimeout(resolve, simulatedDelay)
    )

    const elapsedTime = Math.round(performance.now() - startTime)
    setLatency(elapsedTime)

    // PLC IP kontrolü
    if (targetIP === PLC_IP) {
      setStatus('connected')
      setMessage(`PLC bağlantısı başarılı: ${targetIP}`)
    } else {
      setStatus('error')
      setMessage(`Bağlantı başarısız: ${targetIP} yanıt vermiyor.`)
    }
  }

  return (
    <main className="app-container">
      <section className="connection-card">
        <header className="app-header">
          <div className="brand-icon">PLC</div>

          <div>
            <h1>PLC Connect</h1>
            <p>Industrial Connection Simulator</p>
          </div>

          <span className="simulation-badge">SIMULATION</span>
        </header>

        <div className="form-section">
          <label htmlFor="plc-ip">PLC IP Address</label>

          <div className="input-group">
            <input
              id="plc-ip"
              type="text"
              value={ipAddress}
              onChange={(event) => setIpAddress(event.target.value)}
              placeholder="192.168.1.166"
              disabled={status === 'connecting'}
            />

            <button
              onClick={handleConnect}
              disabled={status === 'connecting'}
            >
              {status === 'connecting'
                ? 'Connecting...'
                : status === 'connected'
                  ? 'Reconnect'
                  : 'Connect'}
            </button>
          </div>
        </div>

        <div className={`status-message ${status}`}>
          {status === 'idle' && 'PLC bağlantısı bekleniyor.'}
          {status === 'connecting' && message}
          {(status === 'connected' || status === 'error') && message}
        </div>

        <div className="metrics">
          <div className="metric-card">
            <span>Status</span>
            <strong className={status}>
              {status === 'connected'
                ? 'ONLINE'
                : status === 'connecting'
                  ? 'CONNECTING'
                  : status === 'error'
                    ? 'OFFLINE'
                    : '—'}
            </strong>
          </div>

          <div className="metric-card">
            <span>Latency</span>
            <strong>
              {latency !== null ? `${latency} ms` : '—'}
            </strong>
          </div>

          <div className="metric-card">
            <span>Loop Counter</span>
            <strong>{loopCount}</strong>
          </div>
        </div>

        <footer className="card-footer">
          <span>PLC Simulator</span>
          <span>React + TypeScript</span>
        </footer>
      </section>
    </main>
  )
}

export default App
