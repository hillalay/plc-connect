
import { useEffect, useState } from 'react'
import './App.css'

type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'error'

const PLC_IP = '192.168.1.166'

function App() {
  const [ipAddress, setIpAddress] = useState(PLC_IP)
  const [status, setStatus] = useState<ConnectionStatus>('idle')
  const [message, setMessage] = useState('')
  const [latency, setLatency] = useState<number | null>(null)
  const [loopCount, setLoopCount] = useState(0)

  useEffect(() => {
    if (status !== 'connected') return

    const interval = window.setInterval(() => {
      setLoopCount((previous) => previous + 1)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [status])

  const handleConnect = () => {
    setStatus('connecting')
    setMessage('')
    setLatency(null)
    setLoopCount(0)

    window.setTimeout(() => {
      if (ipAddress.trim() === PLC_IP) {
        setStatus('connected')
        setMessage(`PLC bağlantısı başarılı: ${PLC_IP}`)
        setLatency(12)
      } else {
        setStatus('error')
        setMessage(`Bağlantı başarısız: ${ipAddress || 'IP adresi'} yanıt vermiyor.`)
      }
    }, 800)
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
              {status === 'connecting' ? 'Connecting...' : 'Connect'}
            </button>
          </div>
        </div>

        <div className={`status-message ${status}`}>
          {status === 'idle' && 'PLC bağlantısı bekleniyor.'}
          {status === 'connecting' && 'PLC bağlantısı kuruluyor...'}
          {(status === 'connected' || status === 'error') && message}
        </div>

        <div className="metrics">
          <div className="metric-card">
            <span>Status</span>
            <strong className={status}>
              {status === 'connected' ? 'ONLINE' :
               status === 'connecting' ? 'CONNECTING' :
               status === 'error' ? 'OFFLINE' : '—'}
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

