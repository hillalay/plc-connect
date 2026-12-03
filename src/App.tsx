
import { useEffect, useState } from "react";
import {
  connectToPlc,
  checkHeartbeat,
  setPlcAvailability,
} from "./services/plcSimulation";
import "./App.css";

type ConnectionStatus =
  | "idle"
  | "connecting"
  | "connected"
  | "disconnected"
  | "reconnecting"
  | "error";

const MAX_RETRIES = 5;
const BASE_RETRY_DELAY = 1000;
const HEARTBEAT_INTERVAL = 3000;

const STATUS_LABELS: Record<ConnectionStatus, string> = {
  idle: "—",
  connecting: "CONNECTING",
  connected: "ONLINE",
  disconnected: "OFFLINE",
  reconnecting: "RECONNECTING",
  error: "OFFLINE",
};

function App() {
  const [ipAddress, setIpAddress] = useState("192.168.1.166");
  const [status, setStatus] = useState<ConnectionStatus>("idle");
  const [message, setMessage] = useState("");
  const [latency, setLatency] = useState<number | null>(null);
  const [loopCount, setLoopCount] = useState(0);
  const [lastHeartbeat, setLastHeartbeat] =
    useState<Date | null>(null);
  const [plcAvailable, setPlcAvailable] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const [autoReconnect, setAutoReconnect] = useState(true);

  // Loop counter
  useEffect(() => {
    if (status !== "connected") return;

    const interval = setInterval(() => {
      setLoopCount((previous) => previous + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  // Heartbeat monitoring
  useEffect(() => {
    if (status !== "connected") return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    const handleConnectionLoss = (errorMessage: string) => {
      setLatency(null);
      setRetryCount(0);
      setMessage(errorMessage);

      setStatus(autoReconnect ? "reconnecting" : "error");
    };

    const runHeartbeat = async () => {
      try {
        const result = await checkHeartbeat(ipAddress);

        if (cancelled) return;

        if (result.success) {
          setLatency(result.latencyMs);
          setLastHeartbeat(new Date());

          timer = setTimeout(
            runHeartbeat,
            HEARTBEAT_INTERVAL,
          );
        } else {
          handleConnectionLoss(result.message);
        }
      } catch {
        if (cancelled) return;

        handleConnectionLoss(
          "Heartbeat kontrolünde hata oluştu.",
        );
      }
    };

    timer = setTimeout(runHeartbeat, HEARTBEAT_INTERVAL);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [status, ipAddress, autoReconnect]);

  // Automatic reconnection
  useEffect(() => {
    if (status !== "reconnecting") return;
    if (!autoReconnect) return;
    if (retryCount >= MAX_RETRIES) return;

    let cancelled = false;

    const delay =
      BASE_RETRY_DELAY * Math.pow(2, retryCount);

    const handleRetryFailure = () => {
      const nextRetry = retryCount + 1;

      setRetryCount(nextRetry);

      if (nextRetry >= MAX_RETRIES) {
        setStatus("error");
        setMessage(
          "Otomatik bağlantı başarısız: maksimum deneme sayısına ulaşıldı.",
        );
      }
    };

    const timer = setTimeout(async () => {
      try {
        const result = await connectToPlc(ipAddress);

        if (cancelled) return;

        if (result.success) {
          setStatus("connected");
          setLatency(result.latencyMs);
          setLastHeartbeat(null);
          setRetryCount(0);
          setLoopCount(0);

          setMessage(
            `PLC bağlantısı yeniden kuruldu: ${result.ip}`,
          );
        } else {
          handleRetryFailure();
        }
      } catch {
        if (cancelled) return;

        handleRetryFailure();
      }
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [status, retryCount, ipAddress, autoReconnect]);

  // Manual connection
  const handleConnect = async () => {
    if (
      status === "connecting" ||
      status === "connected" ||
      status === "reconnecting"
    ) {
      return;
    }

    setRetryCount(0);
    setLastHeartbeat(null);
    setStatus("connecting");
    setMessage("PLC bağlantısı kuruluyor...");
    setLatency(null);
    setLoopCount(0);

    try {
      const result = await connectToPlc(ipAddress);

      setLatency(result.latencyMs);

      if (result.success) {
        setStatus("connected");
        setMessage(
          `PLC bağlantısı başarılı: ${result.ip}`,
        );
      } else {
        setStatus("error");
        setMessage(result.message);
      }
    } catch {
      setStatus("error");
      setLatency(null);
      setMessage(
        "Beklenmeyen bir bağlantı hatası oluştu.",
      );
    }
  };

  // Manual disconnection and retry cancellation
  const handleDisconnect = () => {
    setMessage(
      status === "reconnecting"
        ? "Otomatik bağlantı denemeleri iptal edildi."
        : "PLC bağlantısı kesildi.",
    );

    setStatus("disconnected");
    setLatency(null);
    setLoopCount(0);
    setLastHeartbeat(null);
    setRetryCount(0);
  };

  // Simulated device availability
  const handleTogglePlcAvailability = () => {
    const nextAvailability = !plcAvailable;

    setPlcAvailability(nextAvailability);
    setPlcAvailable(nextAvailability);
  };

  const isConnectionActive =
    status === "connecting" ||
    status === "connected" ||
    status === "reconnecting";

  return (
    <main className="app-container">
      <section className="connection-card">
        <header className="app-header">
          <div className="brand-icon">PLC</div>

          <div>
            <h1>PLC Connect</h1>
            <p>Industrial Connection Simulator</p>
          </div>

          <span className="simulation-badge">
            SIMULATION
          </span>
        </header>

        <div className="form-section">
          <label htmlFor="plc-ip">
            PLC IP Address
          </label>

          <div className="input-group">
            <input
              id="plc-ip"
              type="text"
              value={ipAddress}
              onChange={(event) =>
                setIpAddress(event.target.value)
              }
              placeholder="192.168.1.166"
              disabled={isConnectionActive}
            />

            {status === "connected" ||
            status === "reconnecting" ? (
              <button
                className="disconnect-button"
                onClick={handleDisconnect}
              >
                {status === "reconnecting"
                  ? "Cancel Retry"
                  : "Disconnect"}
              </button>
            ) : (
              <button
                onClick={handleConnect}
                disabled={status === "connecting"}
              >
                {status === "connecting"
                  ? "Connecting..."
                  : "Connect"}
              </button>
            )}
          </div>
        </div>

        <div
          className={`status-message ${status}`}
          role="status"
        >
          {status === "idle"
            ? "PLC bağlantısı bekleniyor."
            : status === "reconnecting"
              ? `Bağlantı koptu. Yeniden bağlantı denemesi (${retryCount + 1}/${MAX_RETRIES}) bekleniyor veya gerçekleştiriliyor...`
              : message}
        </div>

        <div className="metrics">
          <div className="metric-card">
            <span>Status</span>
            <strong className={status}>
              {STATUS_LABELS[status]}
            </strong>
          </div>

          <div className="metric-card">
            <span>Latency</span>
            <strong>
              {latency !== null ? `${latency} ms` : "—"}
            </strong>
          </div>

          <div className="metric-card">
            <span>Loop Counter</span>
            <strong>{loopCount}</strong>
          </div>
        </div>

        <div className="heartbeat-panel">
          <div className="heartbeat-info">
            <span>Last Heartbeat</span>

            <strong>
              {lastHeartbeat
                ? lastHeartbeat.toLocaleTimeString()
                : "—"}
            </strong>

            <small>
              Heartbeat interval: 3 seconds
            </small>
          </div>

          <div className="simulation-controls">
            <span>
              PLC Availability:{" "}
              {plcAvailable ? "ON" : "OFF"}
            </span>

            <button
              className={`simulation-button ${
                plcAvailable ? "failure" : "restore"
              }`}
              onClick={handleTogglePlcAvailability}
              disabled={status === "connecting"}
            >
              {plcAvailable
                ? "Simulate Failure"
                : "Restore PLC"}
            </button>
          </div>
        </div>

        <div className="retry-panel">
          <label>
            <input
              type="checkbox"
              checked={autoReconnect}
              disabled={status === "reconnecting"}
              onChange={(event) =>
                setAutoReconnect(event.target.checked)
              }
            />
            Auto Reconnect
          </label>

          <span>
            Failed Retries: {retryCount}/{MAX_RETRIES}
          </span>
        </div>

        <footer className="card-footer">
          <span>PLC Simulator</span>
          <span>React + TypeScript</span>
        </footer>
      </section>
    </main>
  );
}

export default App;
