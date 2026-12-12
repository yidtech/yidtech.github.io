# Referral, Viral Footer & Komisi ("Cuan")

<Badge type="tip" text="verified" /> · sumber: `feature.referral-commission` v2 (2026-12-12)

Program akuisisi dua sisi (*Two-Sided Referral & Affiliate Commission*) untuk pasar Indonesia: **User A** membagikan kode/tautan referral — langsung maupun otomatis via footer undangan publik — sehingga **User B** mendapat diskon pada pembelian pertamanya dan User A memperoleh komisi dari transaksi undangan berbayar.

## Model Bisnis & Aturan Komisi

1. **Referrer (User A):**
   - Otomatis memperoleh `referralCode` unik (`YUYU-XXXXXX`) saat akun aktif/onboarded.
   - Mendapat komisi dari pembayaran bersih (`orders.amount_idr`): default **15%** untuk akun `PERSONAL` dan **20%** untuk akun `BUSINESS`/WO/EO.
2. **Referred User (User B):**
   - Mendaftar melalui `?ref=<CODE>` (di `/register` atau footer undangan publik `/?ref=<CODE>&inv=<ID>`) atau menginput kode saat registrasi/onboarding.
   - Mendapat **welcome discount 10%** otomatis pada order undangan berbayar pertama.
   - Skema bersifat *single-level* (bukan MLM berjenjang).
3. **Viral Loop Undangan Publik:**
   - Undangan gratis menampilkan badge CTA di footer publik dengan parameter `?ref=<owner_referral_code>&inv=<invitation_id>` dan mencatat `source_channel = 'INVITATION_FOOTER'`.
4. **Siklus Saldo & Pencairan (`Payout`):**
   - `PENDING` → dibuat otomatis satu transaksi SQL saat order berbayar berubah ke `paid`.
   - `AVAILABLE` → aktif setelah *hold window* anti-refund (`paid_at + 3 hari`).
   - `PAID_OUT` → dicairkan ke Bank / E-Wallet Indonesia (BCA, BRI, BNI, Mandiri, GoPay, OVO, DANA). Minimum pencairan **Rp 50.000**.

## Aturan Keamanan & Anti-Fraud

- **Single Immutable Attribution:** `UNIQUE (referred_user_id)` pada `referral_attributions`.
- **No Self-Referral:** Menolak user ID, telepon terverifikasi, atau email kanonis identik (`INV-23-002`).
- **Idempotency per Order:** `UNIQUE (order_id)` pada `referral_commissions`.
- **Atomic Wallet Withdraw:** Mengunci komisi `AVAILABLE` dengan `SELECT ... FOR UPDATE`.

## Halaman & Kode Error

- Dashboard `/referrals`: ringkasan kode referral, salin tautan, statistik saldo, riwayat komisi, dan pengajuan pencairan.
- Preview diskon welcome 10% terintegrasi di `/subscribe` dan `UpgradeDrawer`.
- Kode error domain `referral (23)`: `INV-23-001` (`REFERRAL_CODE_INVALID`), `INV-23-002` (`REFERRAL_SELF_FORBIDDEN`), `INV-23-003` (`REFERRAL_ALREADY_ATTRIBUTED`), `INV-23-004` (`REFERRAL_INSUFFICIENT_BALANCE`).
