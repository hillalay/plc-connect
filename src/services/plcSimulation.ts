
const PLC_IP = '192.168.1.166'

export type PlcConnectionResult =
  | {
      success: true
      ip: string
      latencyMs: number
    }
  | {
      success: false
      ip: string
      latencyMs: number | null
      message: string
    }

// Girilen adresin geçerli bir IPv4 olup olmadığını kontrol eder.
export function isValidIPv4(ip: string): boolean {
  const parts = ip.split('.')

  if (parts.length !== 4) return false

  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false

    const number = Number(part)
    return number >= 0 && number <= 255
  })
}

// Simüle edilmiş PLC bağlantısını gerçekleştirir.
export async function connectToPlc(
  ipAddress: string,
): Promise<PlcConnectionResult> {
  const targetIP = ipAddress.trim()

  // 1. Boş giriş kontrolü
  if (!targetIP) {
    return {
      success: false,
      ip: targetIP,
      latencyMs: null,
      message: 'Lütfen bir IP adresi girin.',
    }
  }

  // 2. IP format kontrolü
  if (!isValidIPv4(targetIP)) {
    return {
      success: false,
      ip: targetIP,
      latencyMs: null,
      message: 'Geçersiz IP adresi. Örnek: 192.168.1.166',
    }
  }

  // 3. Bağlantı gecikmesini simüle et
  const startTime = performance.now()
  const simulatedDelay = 100 + Math.random() * 100

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, simulatedDelay)
  })

  const latencyMs = Math.round(performance.now() - startTime)

  // 4. PLC IP adresini kontrol et
  if (targetIP === PLC_IP) {
    return {
      success: true,
      ip: targetIP,
      latencyMs,
    }
  }

  // 5. PLC bulunamadı
  return {
    success: false,
    ip: targetIP,
    latencyMs,
    message: `Bağlantı başarısız: ${targetIP} yanıt vermiyor.`,
  }
}
