# Backend-Ready Architecture Migration Guide

## 📋 Genel Bakış

Bu dokümantasyon, Health Tourism CRM projesinin **backend-ready** mimariye geçiş sürecini açıklar. Proje artık **Service Layer**, **Zod Validation**, ve **TanStack Query** kullanarak geliştirilmiştir.

---

## 🏗️ Yeni Klasör Yapısı

```
healthtour-crm/
├── src/
│   ├── schemas/              # Zod validation schemas
│   │   └── customerSchema.ts
│   ├── services/            # Service layer (data fetching)
│   │   ├── customerService.ts
│   │   └── mockData.ts
│   ├── hooks/               # TanStack Query hooks
│   │   └── useCustomers.ts
│   ├── components/          # Example components
│   │   └── CustomerList.tsx
│   └── config/             # Configuration files
│       └── queryClient.ts
├── components/              # Existing components (legacy)
├── contexts/               # Existing contexts (legacy)
└── ...
```

---

## 🔄 Migration Stratejisi

### Phase 1: Service Layer (✅ Tamamlandı)

**Hedef**: Tüm veri çekme işlemlerini service layer'a taşıma

**Yapılanlar**:
- ✅ `src/services/customerService.ts` oluşturuldu
- ✅ Tüm CRUD operasyonları Promise döndürüyor
- ✅ Network delay simülasyonu (500-1000ms) eklendi
- ✅ localStorage ile entegrasyon
- ✅ Filtering logic service layer'da

**Kullanım**:
```typescript
import { getCustomers, createCustomer, updateCustomer } from '../services/customerService';

// Get all customers
const customers = await getCustomers({ agentId: 'u2', stage: 'NEW' });

// Create customer
const newCustomer = await createCustomer(customerData);

// Update customer
const updated = await updateCustomer(id, updateData);
```

---

### Phase 2: Zod Schemas (✅ Tamamlandı)

**Hedef**: TypeScript tiplerini Zod şemalarından türetme

**Yapılanlar**:
- ✅ `src/schemas/customerSchema.ts` oluşturuldu
- ✅ Health tourism'a özel alanlar eklendi:
  - `treatmentTypes`: Tedavi türleri enum
  - `depositAmount`: Peşinat tutarı
  - `flightNumber`: Uçuş numarası
  - `hotelName`, `hospitalName`, `doctorName`: Sağlık turizmi alanları
- ✅ TypeScript tipleri otomatik türetiliyor
- ✅ Validation kuralları tanımlandı

**Kullanım**:
```typescript
import { Customer, CreateCustomerDTO, CustomerSchema } from '../schemas/customerSchema';

// Type inference
const customer: Customer = { ... };

// Validation
const result = CustomerSchema.safeParse(data);
if (result.success) {
  const validCustomer = result.data;
}
```

---

### Phase 3: TanStack Query (✅ Tamamlandı)

**Hedef**: React Query ile state management ve caching

**Yapılanlar**:
- ✅ `@tanstack/react-query` kuruldu
- ✅ `src/hooks/useCustomers.ts` oluşturuldu
- ✅ Query keys yapılandırıldı
- ✅ Mutations için cache invalidation eklendi
- ✅ `QueryClientProvider` App.tsx'e eklendi

**Kullanım**:
```typescript
import { useCustomers, useCreateCustomer } from '../hooks/useCustomers';

function MyComponent() {
  const { data, isLoading, isError } = useCustomers({ agentId: 'u2' });
  const createMutation = useCreateCustomer();

  const handleCreate = async () => {
    await createMutation.mutateAsync(customerData);
  };

  if (isLoading) return <Loading />;
  if (isError) return <Error />;
  
  return <CustomerList customers={data} />;
}
```

---

### Phase 4: Example Component (✅ Tamamlandı)

**Hedef**: Yeni mimariyi kullanan örnek component

**Yapılanlar**:
- ✅ `src/components/CustomerList.tsx` oluşturuldu
- ✅ Loading, Error, Empty states handle ediliyor
- ✅ Bulk operations (select, assign) eklendi
- ✅ TanStack Query hooks kullanılıyor

---

## 🔌 Backend Entegrasyonu (Gelecek)

### Adım 1: API Client Oluşturma

`src/services/apiClient.ts` dosyası oluşturulacak:

```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (auth token ekleme)
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
```

### Adım 2: Service Layer'ı Güncelleme

`src/services/customerService.ts` dosyasında sadece API çağrıları değiştirilecek:

```typescript
// ÖNCE (localStorage):
const saved = storage.get<Customer[]>(STORAGE_KEYS.LEADS, []);
return saved;

// SONRA (API):
import apiClient from './apiClient';

export const getCustomers = async (filters?: {...}) => {
  const response = await apiClient.get('/customers', { params: filters });
  return response.data;
};

export const createCustomer = async (data: CreateCustomerDTO) => {
  const response = await apiClient.post('/customers', data);
  return response.data;
};

export const updateCustomer = async (id: string, data: UpdateCustomerDTO) => {
  const response = await apiClient.patch(`/customers/${id}`, data);
  return response.data;
};
```

**ÖNEMLİ**: Component'ler hiç değişmeyecek! Sadece service layer güncellenecek.

---

## 📝 Best Practices

### 1. Service Layer Kullanımı

✅ **DO**:
```typescript
// Component'te
const { data } = useCustomers();
```

❌ **DON'T**:
```typescript
// Component'te direkt localStorage kullanma
const customers = storage.get('leads');
```

### 2. Type Safety

✅ **DO**:
```typescript
import { Customer } from '../schemas/customerSchema';
const customer: Customer = { ... };
```

❌ **DON'T**:
```typescript
// Manuel interface tanımlama
interface Customer { ... }
```

### 3. Error Handling

✅ **DO**:
```typescript
const { data, isError, error } = useCustomers();
if (isError) {
  return <ErrorComponent error={error} />;
}
```

❌ **DON'T**:
```typescript
try {
  const data = await getCustomers();
} catch (e) {
  // Component'te try-catch kullanma, React Query handle ediyor
}
```

### 4. Loading States

✅ **DO**:
```typescript
const { data, isLoading } = useCustomers();
if (isLoading) return <LoadingSpinner />;
```

---

## 🧪 Testing

### Service Layer Test

```typescript
import { getCustomers, createCustomer } from '../services/customerService';

describe('customerService', () => {
  it('should fetch customers', async () => {
    const customers = await getCustomers();
    expect(customers).toBeInstanceOf(Array);
  });

  it('should create a customer', async () => {
    const newCustomer = await createCustomer(mockData);
    expect(newCustomer.id).toBeDefined();
  });
});
```

### Hook Test

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useCustomers } from '../hooks/useCustomers';

describe('useCustomers', () => {
  it('should fetch customers', async () => {
    const { result } = renderHook(() => useCustomers());
    
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    
    expect(result.current.data).toBeInstanceOf(Array);
  });
});
```

---

## 🚀 Geçiş Planı

### Mevcut Durum
- ✅ Service layer oluşturuldu
- ✅ Zod schemas tanımlandı
- ✅ TanStack Query kuruldu
- ✅ Example component yazıldı

### Sonraki Adımlar

1. **Diğer Modüller için Service Layer**
   - `userService.ts`
   - `partnerService.ts`
   - `statusService.ts`
   - `reportService.ts`

2. **Mevcut Context'leri Migration**
   - `LeadContext` → `useCustomers` hooks
   - `UserContext` → `useUsers` hooks
   - Diğer context'ler...

3. **Component Refactoring**
   - `MyCustomers.tsx` → Yeni service layer kullan
   - `CustomerManagement.tsx` → Yeni hooks kullan
   - `PatientModal.tsx` → Yeni hooks kullan

4. **Backend API Entegrasyonu**
   - API client oluştur
   - Service layer'ı API'ye bağla
   - Error handling ekle

---

## 📚 Kaynaklar

- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Zod Documentation](https://zod.dev/)
- [React Query Best Practices](https://tkdodo.eu/blog/practical-react-query)

---

## ✅ Checklist

- [x] Service layer oluşturuldu
- [x] Zod schemas tanımlandı
- [x] TanStack Query kuruldu
- [x] QueryClientProvider eklendi
- [x] Example component yazıldı
- [x] Mock data hazırlandı
- [ ] Diğer modüller için service layer
- [ ] Mevcut context'lerin migration'ı
- [ ] Component refactoring
- [ ] Backend API entegrasyonu

---

**Son Güncelleme**: 2024  
**Versiyon**: 1.0  
**Durum**: Service Layer ve TanStack Query kurulumu tamamlandı ✅

