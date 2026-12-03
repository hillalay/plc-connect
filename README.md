
# PLC Connect

PLC Connect, React ve TypeScript kullanılarak geliştirilmiş,
endüstriyel PLC cihazlarının bağlantı davranışlarını simüle eden
bir web uygulamasıdır.

Projenin amacı, IP adresi üzerinden PLC bağlantısını simüle
etmenin yanı sıra bağlantı yaşam döngüsünü yönetmek,
bağlantı kayıplarını tespit etmek ve geçici hatalar karşısında
otomatik olarak yeniden bağlantı kurabilmektir.

## Özellikler

- IP adresi üzerinden PLC bağlantı simülasyonu
- IPv4 adres formatı doğrulama
- Başarılı ve başarısız bağlantı senaryoları
- Bağlantı kurma ve kesme (Connect / Disconnect)
- Bağlantı zaman aşımı (Connection Timeout)
- Simüle edilen bağlantı gecikmesinin ölçülmesi
- Bağlantı süresince artan döngü sayacı
- Heartbeat ile düzenli cihaz erişilebilirlik kontrolü
- Exponential Backoff ile otomatik yeniden bağlantı
- Maksimum yeniden bağlantı deneme sınırı
- Otomatik bağlantı denemelerini iptal edebilme
- Cihaz arızası ve yeniden erişilebilirlik simülasyonu
- Zaman damgalı ve seviyelendirilmiş bağlantı logları
- Vitest ile birim testleri
- Mobil cihazlara uyumlu arayüz

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| React | Kullanıcı arayüzü ve durum yönetimi |
| TypeScript | Tip güvenliği |
| Vite | Geliştirme ve build ortamı |
| CSS | Arayüz tasarımı |
| ESLint | Statik kod analizi |
| Vitest | Birim testleri |
| Git / GitHub | Versiyon kontrolü |

## Kurulum ve Çalıştırma

### 1. Gereksinimler

Uygulamayı çalıştırmadan önce bilgisayarınızda aşağıdaki
araçların kurulu olması gerekmektedir:

- Node.js (24 LTS önerilir)
- npm
- Git

Node.js: https://nodejs.org/
Git: https://git-scm.com/

Kurulumu doğrulamak için terminalde aşağıdaki komutları
çalıştırabilirsiniz:

```bash
node -v
npm -v
git --version
```

### 2. Repository'yi klonlayın

```bash
git clone https://github.com/KULLANICI-ADINIZ/plc-connect.git
```

### 3. Proje dizinine geçin

```bash
cd plc-connect
```

### 4. Bağımlılıkları yükleyin

```bash
npm ci
```

### 5. Uygulamayı başlatın

```bash
npm run dev
```

### 6. Tarayıcıda uygulamayı açın

Varsayılan olarak uygulama aşağıdaki adreste çalışacaktır:

http://localhost:5173/

Terminalde farklı bir port belirtilirse terminalde gösterilen
adres kullanılmalıdır.

Geliştirme sunucusunu durdurmak için terminalde Ctrl + C
tuşlarına basabilirsiniz.

## Kullanım Senaryoları

| IP Adresi | Beklenen Sonuç |
|---|---|
| 192.168.1.166 | Başarılı bağlantı (PLC erişilebilirken) |
| 192.168.1.20 | PLC bulunamadı |
| 192.168.1.99 | Bağlantı zaman aşımı |
| 192.168.1.abc | Geçersiz IP formatı |
| 999.1.1.1 | Geçersiz IP adresi |
| Boş giriş | IP adresi girilmesi uyarısı |

### Başarılı Bağlantı

1. IP adresi alanına `192.168.1.166` yazın.
2. Connect butonuna basın.
3. Bağlantı durumunun ONLINE olduğunu gözlemleyin.
4. Gecikme ve döngü sayacı değerlerini inceleyin.
5. Disconnect butonuyla bağlantıyı sonlandırın.

### Heartbeat ve Bağlantı Kaybı

Heartbeat mekanizması, bağlantı kurulduktan sonra PLC'nin
erişilebilirliğini düzenli olarak kontrol eder.

Her başarılı kontrolün ardından 3 saniye beklenerek
bir sonraki kontrol başlatılır.

Bağlantı kaybını simüle etmek için:

1. PLC'ye başarılı şekilde bağlanın.
2. Simulate Failure butonuna basın.
3. Bir sonraki heartbeat kontrolünü bekleyin.
4. Bağlantı kaybının tespit edildiğini gözlemleyin.

### Otomatik Yeniden Bağlantı

Auto Reconnect özelliği etkinleştirildiğinde, daha önce
başarılı şekilde kurulmuş bir bağlantının kopması durumunda
uygulama otomatik olarak yeniden bağlantı kurmayı dener.

Yeniden bağlantı işlemlerinde Exponential Backoff
stratejisi kullanılmaktadır.

| Deneme | Deneme Öncesi Bekleme Süresi |
|---|---|
| 1 | 1 saniye |
| 2 | 2 saniye |
| 3 | 4 saniye |
| 4 | 8 saniye |
| 5 | 16 saniye |

Maksimum 5 başarısız denemeden sonra otomatik bağlantı
mekanizması durdurulur.

Yeniden bağlantı sürecini test etmek için:

1. Auto Reconnect seçeneğinin aktif olduğundan emin olun.
2. PLC'ye bağlanın.
3. Simulate Failure butonuna basın.
4. RECONNECTING durumunu gözlemleyin.
5. Deneme sınırına ulaşılmadan Restore PLC butonuna basın.
6. Bir sonraki başarılı bağlantı denemesinde uygulamanın
   otomatik olarak ONLINE durumuna geçtiğini gözlemleyin.

Cancel Retry butonu ile otomatik bağlantı denemeleri
iptal edilebilir.

### Bağlantı Logları

Uygulamada gerçekleşen önemli bağlantı olayları zaman
bilgileriyle birlikte kayıt altına alınmaktadır.

Log seviyeleri:

- INFO: Normal sistem işlemleri
- SUCCESS: Başarılı işlemler
- WARN: Uyarılar ve bağlantı kaybı simülasyonları
- ERROR: Başarısız işlemler ve bağlantı hataları

Bellek kullanımını sınırlandırmak amacıyla en fazla son
100 log kaydı saklanmaktadır.

Clear Logs butonuyla kayıtlar temizlenebilir.

## Proje Mimarisi

Uygulamada kullanıcı arayüzü, bağlantı iş mantığı ve log
yönetimi farklı modüllere ayrılmıştır.

```text
plc-connect/
├── public/
├── src/
│   ├── assets/
│   ├── hooks/
│   │   └── useConnectionLogs.ts
│   ├── services/
│   │   ├── plcSimulation.ts
│   │   └── plcSimulation.test.ts
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── package.json
├── package-lock.json
├── eslint.config.js
├── vite.config.ts
├── tsconfig.json
└── README.md
```

### Kullanıcı Arayüzü (App.tsx)

Kullanıcı etkileşimlerini, bağlantı durumlarını, zamanlayıcıları
ve bağlantı yaşam döngüsünü yönetir.

### Servis Katmanı (plcSimulation.ts)

IP adresi doğrulama, bağlantı simülasyonu, zaman aşımı,
gecikme ölçümü ve heartbeat işlemlerini gerçekleştirir.

İş mantığının kullanıcı arayüzünden ayrılması sayesinde
servis fonksiyonları bağımsız olarak test edilebilir.

### Log Yönetimi (useConnectionLogs.ts)

React Custom Hook kullanılarak geliştirilmiştir.

Logların oluşturulması, saklanması, sınırlandırılması ve
temizlenmesinden sorumludur.

## Bağlantı Durumları

Uygulama, sonlu durum makinesi (Finite State Machine)
yaklaşımına benzer bir bağlantı durum yönetimi kullanır.

| Durum | Açıklama |
|---|---|
| idle | İlk bağlantı bekleniyor |
| connecting | Bağlantı kuruluyor |
| connected | Bağlantı başarılı |
| disconnected | Kullanıcı bağlantıyı sonlandırdı |
| reconnecting | Otomatik yeniden bağlantı deneniyor |
| error | Bağlantı başarısız |

## Teknik Tasarım Kararları

- Separation of Concerns: Kullanıcı arayüzü ve iş mantığının
  birbirinden ayrılması.

- Asynchronous Programming: Bağlantı işlemlerinin
  Promise ve async/await kullanılarak yönetilmesi.

- Fault Tolerance: Geçici bağlantı kayıplarından sonra
  otomatik yeniden bağlantı kurulabilmesi.

- Exponential Backoff: Tekrarlanan bağlantı isteklerinin
  kontrollü şekilde gerçekleştirilmesi.

- Resource Management: Bağlantı sonlandırıldığında
  zamanlayıcıların temizlenmesi.

- Race Condition Prevention: İptal edilen heartbeat ve retry
  işlemlerinin eski sonuçlarının bağlantı durumunu
  değiştirmesinin önlenmesi.

- Observability: Bağlantı olaylarının loglar üzerinden
  gözlemlenebilmesi.

- Type Safety: Bağlantı durumlarının ve servis sonuçlarının
  TypeScript tipleriyle tanımlanması.

## Testler

Servis katmanındaki fonksiyonlar için Vitest kullanılarak
birim testleri hazırlanmıştır.

Test kapsamı:

- Geçerli IPv4 adresleri
- Geçersiz IPv4 adresleri
- Boş IP adresi
- Başarılı bağlantı
- Başarısız bağlantı
- Bağlantı zaman aşımı

Testleri tek seferlik çalıştırmak için:

```bash
npx vitest run
```

Kod kalitesi kontrollerini gerçekleştirmek için:

```bash
npm run lint
```

## Production Build

Uygulamanın yayınlanabilir sürümünü oluşturmak için:

```bash
npm run build
```

Oluşturulan build'i yerel ortamda önizlemek için:

```bash
npm run preview
```

## Simülasyon Kapsamı ve Sınırlamalar

Bu proje gerçek bir PLC cihazıyla fiziksel ağ bağlantısı
kurmamaktadır. Bağlantı davranışları servis katmanında
yazılımsal olarak simüle edilmektedir.

- Gecikme değerleri gerçek ağ gecikmesi değildir.
- Döngü sayacı gerçek PLC işlem döngüsünü temsil etmez.
- Log kayıtları tarayıcı belleğinde tutulur ve sayfa
  yenilendiğinde silinir.
- Otomatik yeniden bağlantı deneme sayısı sınırlıdır.
- Heartbeat ve retry işlemlerinin iptal edilmesi,
  devam eden servis çağrısının sonucunun yok sayılmasıyla
  gerçekleştirilir.


## Geliştirici

Hilal Ay
