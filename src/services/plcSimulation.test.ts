import { describe, it, expect } from "vitest";
import { isValidIPv4, connectToPlc } from "./plcSimulation";

describe("isValidIPv4", () => {
  it("geçerli IPv4 adresini kabul etmeli", () => {
    expect(isValidIPv4("192.168.1.166")).toBe(true);
  });

  it("harf içeren IP adresini reddetmeli", () => {
    expect(isValidIPv4("192.168.1.abc")).toBe(false);
  });

  it("255 değerinden büyük okteti reddetmeli", () => {
    expect(isValidIPv4("192.168.1.256")).toBe(false);
  });

  it("eksik oktet içeren adresi reddetmeli", () => {
    expect(isValidIPv4("192.168.1")).toBe(false);
  });

  it("boş adresi reddetmeli", () => {
    expect(isValidIPv4("")).toBe(false);
  });
});

describe("connectToPlc", () => {
  it("doğru PLC IP adresinde bağlantı kurmalı", async () => {
    const result = await connectToPlc("192.168.1.166");

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.ip).toBe("192.168.1.166");
      expect(result.latencyMs).toBeGreaterThanOrEqual(100);
      expect(result.latencyMs).toBeLessThanOrEqual(200);
    }
  });

  it("farklı IP adresinde bağlantıyı reddetmeli", async () => {
    const result = await connectToPlc("192.168.1.20");

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.message).toContain("yanıt vermiyor");
    }
  });

  it("boş IP adresinde hata döndürmeli", async () => {
    const result = await connectToPlc("");

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.message).toBe("Lütfen bir IP adresi girin.");
      expect(result.latencyMs).toBeNull();
    }
  });
  it("PLC yanıt vermediğinde timeout oluşmalı", async () => {
    const result = await connectToPlc("192.168.1.99", 50);

    expect(result).toMatchObject({
      success: false,
      latencyMs: null,
      message: expect.stringContaining("zaman aşımına"),
    });
  });

  it("Bekleme süresi yetersizse bağlantı kurulmamalı", async () => {
    const result = await connectToPlc("192.168.1.166", 10);

    expect(result.success).toBe(false);
    expect(result.latencyMs).toBeNull();
  });

  it("geçersiz IP formatında bağlantı denememeli", async () => {
    const result = await connectToPlc("192.168.1.abc");

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.latencyMs).toBeNull();
      expect(result.message).toContain("Geçersiz IP");
    }
  });
});
