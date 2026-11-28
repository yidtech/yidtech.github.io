# Model data

Tipe TypeScript berikut menggambarkan JSON yang dikirim server. Semua timestamp adalah string RFC 3339 UTC.

## Invitation

```ts
interface Invitation {
  id: string
  workspaceId: string
  slug: string                       // unik global
  title: string
  status: 'draft' | 'published' | 'archived'
  themeId: string
  themeOverrides: object             // override token tema (maks 64 KB)
  templateId: 'classic' | 'split'
  sections: Section[]                // layout lama; diisi default template saat dibuat
  widgets?: Widget[]                 // dokumen widget builder; tidak ada sampai disimpan pertama kali
  type: EventType
  details: CoupleDetails | PersonDetails | HostDetails | OrganizationDetails
  events: Event[]
  timezone: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura'
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  archivedAt: string | null
}

type EventType =
  | 'wedding' | 'engagement'                                // couple
  | 'birthday' | 'aqiqah' | 'khitanan' | 'graduation'       // person
  | 'syukuran' | 'reunion' | 'other'                        // host
  | 'corporate' | 'seminar'                                 // organization
```

## Event

Satu sesi acara, mis. "Akad Nikah" atau "Resepsi".

```ts
interface Event {
  id: string              // wajib, unik dalam undangan, maks 64
  name: string            // maks 120
  date: string            // "YYYY-MM-DD" di zona waktu undangan
  startTime: string       // "HH:mm"
  endTime: string | null  // "HH:mm"; null = sampai selesai
  venueName: string       // maks 200
  address: string         // maks 500
  mapsUrl: string | null  // maks 2048
}
```

Sesi dianggap **lengkap** untuk publish bila `name`, `date`, `startTime`, dan `venueName` terisi.

## details

Bentuk `details` mengikuti `type`. Field yang tidak dikirim diisi default (string kosong / `null` / `[]`),
dan string di-*trim*.

```ts
interface Person { fullName: string /* ≤120 */; nickname: string /* ≤40 */; parentNames: string /* ≤200 */ }

// wedding, engagement — publish butuh groom.fullName & bride.fullName
interface CoupleDetails { groom: Person; bride: Person }

// birthday, aqiqah, khitanan, graduation — publish butuh person.fullName
interface PersonDetails { person: Person; age: number | null /* 0–150 */; institution: string /* ≤120 */ }

// syukuran, reunion, other — publish butuh hostName
interface HostDetails { hostName: string /* ≤120 */; description: string /* ≤500 */ }

// corporate, seminar — publish butuh organizer
interface OrganizationDetails {
  organizer: string      // ≤120
  description: string    // ≤500
  speakers: { id: string; name: string; role: string }[]   // ≤20, id & name wajib
}
```

## Widget

```ts
interface Widget {
  id: string             // unik
  type: 'button' | 'countdown' | 'couple' | 'cover' | 'divider' | 'events' | 'footer' | 'gallery'
      | 'gift' | 'heading' | 'image' | 'location' | 'loveStory' | 'music' | 'rsvp' | 'spacer' | 'text'
  visible?: boolean
  locked?: boolean
  props?: object         // divalidasi frontend; untuk rsvp juga oleh backend (lihat di bawah)
  styles?: object
  responsive?: object
}

// props widget rsvp (maks 1 per undangan)
interface RsvpProps { deadline?: string /* YYYY-MM-DD, inklusif */; maxGuests?: number /* 1–10, default 2 */; allowMaybe?: boolean }
```

## Guest

```ts
interface Guest {
  id: string
  workspaceId: string
  invitationId: string
  fullname: string           // ≤100
  description: string        // ≤255, catatan internal
  phone_number: string       // "62…" atau ""
  group_name: string         // ≤50
  pax: number                // 1–10
  token: string              // "gt_" + 32 hex, untuk link personal & QR
  source: 'list' | 'walk_in'
  createdAt: string
  updatedAt: string
}

interface PublicGuest {
  token: string
  name: string
  pax: number
  rsvp: { attending: boolean; maybe?: boolean; guests: number; message: string } | null
  checkinEnabled: boolean
}
```

## Rsvp

```ts
interface Rsvp {
  id: string
  workspaceId: string
  invitationId: string
  guestId: string | null     // null = jawaban anonim (tanpa token)
  name: string
  attending: boolean
  maybe?: boolean            // true = "Mungkin" (attending selalu false)
  guests: number
  message: string
  createdAt: string
  updatedAt?: string         // ada bila jawaban pernah diperbarui
}
```

## Workspace & User

```ts
interface Workspace {
  id: string
  name: string
  kind: 'personal' | 'business'
  ownerId: string
  role: string               // role user yang meminta: 'owner' | 'admin' | …
  createdAt: string
  updatedAt: string
}

interface User { id: string; name: string; email: string; avatarUrl: string | null }
```

## Billing

```ts
type Entitlements = Record<string, boolean | number>   // angka -1 = tanpa batas

interface Plan { id: string; name: string; kind: 'free' | 'one_off'; priceIdr: number; entitlements: Entitlements }

interface UsageItem { key: string; limit: number; used: number }

interface Summary { plan: Plan; entitlements: Entitlements; usage: UsageItem[] }

interface Upgrade {
  id: string; workspaceId: string; invitationId: string; planId: string
  source: 'purchase' | 'credit' | 'voucher' | 'admin'
  activeUntil: string; createdAt: string
}

interface InvitationEntitlements {
  invitationId: string; plan: Plan; upgrade: Upgrade | null; entitlements: Entitlements; usage: UsageItem[]
}

interface Quote { code: string; planId: string; priceIdr: number; discountIdr: number; amountIdr: number }

interface Order {
  id: string; workspaceId: string
  planId: string; planName: string
  invitationId: string; invitationTitle: string
  priceIdr: number; discountIdr: number; amountIdr: number
  voucherCode: string | null
  status: 'pending' | 'paid' | 'failed' | 'expired'
  gateway: string            // 'mock' saat pengembangan
  paymentUrl: string
  expiresAt: string; paidAt: string | null; createdAt: string
}
```

## Check-in

```ts
interface CheckIn {
  id: string; workspaceId: string; invitationId: string
  eventId: string; guestId: string
  arrivedPax: number         // 1–20
  souvenirAt: string | null
  note: string               // ≤200
  clientId: string           // idempotency key perangkat
  deviceId: string
  checkedInAt: string
}

interface CheckinGuest { id: string; fullname: string; group_name: string; token: string; source: 'list' | 'walk_in' }

interface CheckinSnapshot {
  invitationId: string; title: string
  events: { id: string; name: string; date: string; startTime: string }[]
  guests: CheckinGuest[]
  checkins: CheckIn[]
  syncedAt: string
}

interface CheckinResult { checkin: CheckIn; guest: CheckinGuest }
```

## Media

```ts
interface Media {
  id: string; workspaceId: string
  url: string                // URL publik file
  fileName: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'
  size: number               // byte
  createdAt: string
}
```
