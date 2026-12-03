const PLC_IP = "192.168.1.166";
const DEFAULT_TIMEOUT_MS = 3000;
const TIMEOUT_IP = "192.168.1.99";

export type PlcConnectionResult =
  | {
      success: true;
      ip: string;
      latencyMs: number;
    }
  | {
      success: false;
      ip: string;
      latencyMs: number | null;
      message: string;
    };

export function isValidIPv4(ip: string): boolean {
  const parts = ip.split(".");

  if (parts.length !== 4) return false;

  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;

    const number = Number(part);
    return number >= 0 && number <= 255;
  });
}

export async function connectToPlc(
  ipAddress: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<PlcConnectionResult> {
  const targetIP = ipAddress.trim();

  if (!targetIP) {
    return {
      success: false,
      ip: targetIP,
      latencyMs: null,
      message: "Lütfen bir IP adresi girin.",
    };
  }

  if (!isValidIPv4(targetIP)) {
    return {
      success: false,
      ip: targetIP,
      latencyMs: null,
      message: "Geçersiz IP adresi. Örnek: 192.168.1.166",
    };
  }

  const startTime = performance.now();

  const simulatedDelay =
    targetIP === TIMEOUT_IP ? 5000 : 100 + Math.random() * 180;

  return new Promise<PlcConnectionResult>((resolve) => {
    const connectionTimer = setTimeout(() => {
      clearTimeout(timeoutTimer);

      const latencyMs = Math.round(performance.now() - startTime);

      if (targetIP === PLC_IP && isPlcAvailable) {
        resolve({
          success: true,
          ip: targetIP,
          latencyMs,
        });
      } else {
        resolve({
          success: false,
          ip: targetIP,
          latencyMs,
          message: `Bağlantı başarısız: ${targetIP} adresinde PLC bulunamadı.`,
        });
      }
    }, simulatedDelay);

    const timeoutTimer = setTimeout(() => {
      clearTimeout(connectionTimer);

      resolve({
        success: false,
        ip: targetIP,
        latencyMs: null,
        message: `Bağlantı zaman aşımına uğradı: ${targetIP} yanıt vermiyor.`,
      });
    }, timeoutMs);
  });
}

export type HeartbeatResult =
  | {
      success: true;
      latencyMs: number;
    }
  | {
      success: false;
      latencyMs: null;
      message: string;
    };

let isPlcAvailable = true;

export function setPlcAvailability(available: boolean): void {
  isPlcAvailable = available;
}

export async function checkHeartbeat(
  ipAddress: string,
): Promise<HeartbeatResult> {
  const startTime = performance.now();

  const simulatedDelay = 100 + Math.random() * 100;

  await new Promise<void>((resolve) => {
    setTimeout(resolve, simulatedDelay);
  });

  if (ipAddress.trim() !== PLC_IP || !isPlcAvailable) {
    return {
      success: false,
      latencyMs: null,
      message: "Heartbeat başarısız: PLC yanıt vermiyor.",
    };
  }

  return {
    success: true,
    latencyMs: Math.round(performance.now() - startTime),
  };
}
