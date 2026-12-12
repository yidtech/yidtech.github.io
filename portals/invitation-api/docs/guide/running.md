# Menjalankan lokal

## Prasyarat

- Go 1.26+
- PostgreSQL 14+ (atau Docker untuk `docker compose`)

## Dengan PostgreSQL lokal

```bash
# repo: YIDTech/invitation-service-go
cd invitation-service-go
cp .env.example .env
make db-create      # createdb invitation_service & invitation_service_test
make seed           # migrasi + data demo (usr_001, ws_personal, ws_eo, inv_001..005)
make run            # http://localhost:8080
```

Migrasi juga dijalankan otomatis saat server start (`AUTO_MIGRATE=true`), dan aman dijalankan beberapa
replika sekaligus karena memakai advisory lock.

## Dengan Docker Compose

```bash
make docker-up                         # PostgreSQL :5433, API :8080
docker compose exec api /app/seed      # data demo
make docker-down
```

## Menghubungkan invitation-web

Di `invitation-web/.env`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_MOCK_ENABLED=false
```

Dev server frontend berjalan di `:4001`, yang sudah ada di `CORS_ALLOW_ORIGINS` default. Pada mode `AUTH_MODE=keycloak`, login dilakukan via BFF Next.js (`/api/v1/auth/login`) dan frontend mengirim Bearer JWT Keycloak; pada mode `AUTH_MODE=dev` dipakai user dev tanpa verifikasi Keycloak.

## Data demo

| Data | Isi |
|---|---|
| User | `usr_001` (Yudi) |
| Workspace | `ws_personal` (personal), `ws_eo` (Nusantara Event Organizer) |
| Undangan | `inv_001` `andi-sari` (draft), `inv_002` `budi-maya` (published), `inv_003` `rudi-dewi-2025` (archived), `inv_004` `ulang-tahun-kirana` (published), `inv_005` `seminar-ekonomi-digital` (draft) |
| Voucher | `HEMAT20` (20%), `LAMA10` (kedaluwarsa) |

## Konfigurasi

| Variabel | Default | Keterangan |
|---|---|---|
| `APP_ENV` | `development` | `development`, `test`, `production` |
| `HTTP_ADDR` | `:8080` | Alamat listen |
| `DATABASE_URL` | `postgres://localhost:5432/invitation_service?sslmode=disable` | Connection string pgx |
| `AUTO_MIGRATE` | `true` | Jalankan migrasi saat start |
| `AUTH_MODE` | `keycloak` / `dev` | `keycloak` (JWKS RS256) atau `dev` (`dev` ditolak di production) |
| `KEYCLOAK_*` | – | `ISSUER_URL`, `JWKS_URL`, `CLIENT_ID`, `ADMIN_URL`, `ADMIN_CLIENT_ID/SECRET` |
| `DEV_USER_ID` | `usr_001` | User default mode dev |
| `JWT_SECRET` | – | Wajib bila `AUTH_MODE=jwt` |
| `JWT_ISSUER` | – | Bila diisi, klaim `iss` harus sama |
| `CORS_ORIGINS` | `http://localhost:4001` | Dipisah koma; `*` untuk semua |
| `PAYMENT_GATEWAY` | `mock` | `mock` mengaktifkan `/simulate` (ditolak di production) |
| `ORDER_TTL` | `24h` | Masa berlaku order pending |
| `SITE_URL` | `http://localhost:4001` | Origin publik invitation-web |
| `MEDIA_DIR` | `./data/media` | Direktori penyimpanan upload |
| `MEDIA_BASE_URL` | `http://localhost:8080/media-files` | Prefix URL publik media |
| `MEDIA_MAX_BYTES` | `5242880` | Batas ukuran upload (5 MB) |
| `SHUTDOWN_TIMEOUT` | `15s` | Batas graceful shutdown |

Log berupa teks di `development` dan JSON di lingkungan lain.

## Test

```bash
make test        # unit + integration (go test -race); database TEST_DATABASE_URL di-RESET
make test-unit   # tanpa database
```

Integration test (`internal/app/phase*_test.go`) menjalankan seluruh stack HTTP terhadap PostgreSQL asli dan
dikelompokkan per fase. Test ini juga berfungsi sebagai contoh pemakaian setiap endpoint.
