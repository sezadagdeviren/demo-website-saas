# 🔍 Sidebar Görünmüyor Sorunu - Çözüm

**Tarih:** 2025-12-09 04:20  
**Sorun:** Sidebar'da sadece 6 link görünüyor (Domains ve Reports eksik)

---

## ✅ Kod Doğru - Browser Cache Sorunu

Sidebar kodunda **TÜM 8 LINK MEVCUT:**

```typescript
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Users', href: '/dashboard/users', icon: UsersIcon },
  { name: 'Sites', href: '/dashboard/sites', icon: GlobeAltIcon },
  { name: 'Templates', href: '/dashboard/templates', icon: DocumentDuplicateIcon },
  { name: 'Domains', href: '/dashboard/domains', icon: ServerIcon },      // ✅ VAR
  { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCartIcon },
  { name: 'Reports', href: '/dashboard/reports', icon: ChartBarIcon },    // ✅ VAR
  { name: 'Settings', href: '/dashboard/settings', icon: Cog6ToothIcon },
];
```

---

## 🔧 Çözüm Adımları

### 1. Hard Refresh (En Hızlı Çözüm)

**Mac:**
```
Cmd + Shift + R
veya
Cmd + Option + R
```

**Windows/Linux:**
```
Ctrl + Shift + R
veya
Ctrl + F5
```

### 2. Browser Cache Temizle

**Chrome/Edge:**
1. F12 (Developer Tools)
2. Network tab
3. "Disable cache" checkbox'ı işaretle
4. Sayfayı yenile (F5)

**veya**

1. F12
2. Sağ tık refresh button'a
3. "Empty Cache and Hard Reload" seç

### 3. Sunucuları Yeniden Başlat

```bash
# Terminal'de Ctrl+C ile durdur
# Sonra:
pnpm dev
```

### 4. Browser'ı Kapat ve Tekrar Aç

Bazen browser'ı tamamen kapatıp tekrar açmak gerekir.

---

## 🧪 Test

### Test 1: Sidebar Kontrolü

```bash
# 1. http://localhost:3001/dashboard aç
# 2. Hard refresh yap (Cmd+Shift+R)
# 3. Sidebar'da şunları görmeli sin:

✅ Dashboard
✅ Users
✅ Sites
✅ Templates
✅ Domains      ← Bu görünmeli
✅ Orders
✅ Reports      ← Bu görünmeli
✅ Settings
```

### Test 2: Direct URL

Domains ve Reports sayfalarına direkt git:

```
http://localhost:3001/dashboard/domains
http://localhost:3001/dashboard/reports
```

Sayfalar açılıyorsa, sorun sadece sidebar cache'inde.

---

## 🔍 Alternatif Kontrol

### Console'da Kontrol Et

```javascript
// Browser console'da (F12):
// React DevTools ile sidebar component'ini bul
// navigation array'ini kontrol et
```

### Kaynak Kodu Kontrol

```bash
# Terminal'de:
cat apps/admin/src/components/sidebar.tsx | grep -A 10 "const navigation"
```

Çıktı:
```typescript
const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Users', href: '/dashboard/users', icon: UsersIcon },
  { name: 'Sites', href: '/dashboard/sites', icon: GlobeAltIcon },
  { name: 'Templates', href: '/dashboard/templates', icon: DocumentDuplicateIcon },
  { name: 'Domains', href: '/dashboard/domains', icon: ServerIcon },
  { name: 'Orders', href: '/dashboard/orders', icon: ShoppingCartIcon },
  { name: 'Reports', href: '/dashboard/reports', icon: ChartBarIcon },
  { name: 'Settings', href: '/dashboard/settings', icon: Cog6ToothIcon },
];
```

---

## 🚨 Hala Görünmüyorsa

### 1. TypeScript Hatası Kontrol

```bash
# Terminal'de:
cd apps/admin
npx tsc --noEmit
```

### 2. Build Hatası Kontrol

Terminal'de şu hataları ara:
```
Error: Cannot find module
Module not found
```

### 3. Import Hatası Kontrol

ServerIcon ve ShoppingCartIcon import edilmiş mi:

```typescript
import {
  HomeIcon,
  UsersIcon,
  DocumentDuplicateIcon,
  GlobeAltIcon,
  CubeIcon,
  CreditCardIcon,
  Cog6ToothIcon,
  ChartBarIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ServerIcon,        // ✅ VAR
  ShoppingCartIcon,  // ✅ VAR
} from '@heroicons/react/24/outline';
```

---

## 💡 En Muhtemel Sebep

**Browser Cache!**

Next.js development mode bazen component'leri cache'ler. Hard refresh yapınca düzelir.

---

## 🎯 Hızlı Çözüm

```bash
# 1. Terminal'de sunucuları durdur (Ctrl+C)
# 2. Yeniden başlat
pnpm dev

# 3. Browser'da hard refresh
Cmd + Shift + R (Mac)
Ctrl + Shift + R (Windows/Linux)

# 4. Sidebar'ı kontrol et
# Tüm 8 link görünmeli!
```

---

**Hazırlayan:** AI Assistant  
**Tarih:** 2025-12-09 04:20  
**Durum:** Kod Doğru - Cache Sorunu

**ÖNEMLİ:** Kod tamamen doğru, sadece browser cache temizlenmesi gerekiyor!
