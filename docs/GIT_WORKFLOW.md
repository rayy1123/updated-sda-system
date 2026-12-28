# Aturan Git Workflow & Branching — SDA (Software Development AI)

Dokumen ini mengatur standar pembuatan branch, commit, Pull Request (PR), dan kolaborasi (baik untuk developer maupun AI coding assistant) di repositori **SDA (`sda-web`)**.

---

## 1. Branch Utama (`main`)
- **`main`** adalah branch utama yang selalu dalam kondisi bersih, stabil, dan lolos build (`npm run typecheck && npm run build`).
- **Dilarang push langsung ke `main`** untuk pengerjaan fitur atau perbaikan bug (semua perubahan masuk melalui branch kerja + Pull Request).
- **Setiap pekerjaan baru WAJIB dibuat dari `main` terbaru:**
  ```bash
  git checkout main
  git pull origin main
  ```

---

## 2. Konvensi Penamaan Branch

Format wajib menggunakan **huruf kecil (*lowercase*)**, tanpa spasi, dan memakai tanda hubung (`-` / *kebab-case*):

| Jenis Pekerjaan | Format Wajib | Contoh |
| :--- | :--- | :--- |
| **Fitur Baru** | `<namaOrang>/feature/<deskripsi-singkat>` | `syafii/feature/frontend-portal`<br>`andi/feature/dashboard-export` |
| **Perbaikan Bug (Fixing)** | `<namaOrang>/fix/<deskripsi-singkat>` | `syafii/fix/sidebar-text-wrap`<br>`andi/fix/login-rate-limit` |
| **Dokumentasi** *(opsional)* | `<namaOrang>/docs/<deskripsi-singkat>` | `syafii/docs/frontend-guide` |
| **Refactor / Chore** *(opsional)* | `<namaOrang>/refactor/<deskripsi-singkat>` | `syafii/refactor/feature-based-arch` |

### Contoh Perintah Membuat Branch Baru
```bash
# 1. Pastikan berada di main terbaru
git checkout main
git pull origin main

# 2. Buat branch baru sesuai jenis pekerjaan
# Untuk fitur baru:
git checkout -b syafii/feature/nama-fitur

# Untuk perbaikan bug:
git checkout -b syafii/fix/nama-bug
```

---

## 3. Aturan Commit Message

Gunakan format ringkas bergaya **Conventional Commits**:

```text
<type>(<scope>): <ringkasan singkat & jelas>
```

| Type | Penggunaan | Contoh |
| :--- | :--- | :--- |
| `feat` | Penambahan fitur baru | `feat(terminal): add inline rename for tmux and plain bash` |
| `fix` | Perbaikan bug | `fix(sidebar): prevent two-line wrap on session subtitle` |
| `refactor` | Perombakan struktur kode tanpa ubah perilaku | `refactor(frontend): migrate to feature-based architecture` |
| `style` | Perbaikan UI/CSS/animasi | `style(landing): redesign hero with animated terminal preview` |
| `docs` | Pembaruan dokumentasi (`.md`) | `docs(git): add branching and PR workflow rules` |
| `chore` | Konfigurasi build, dependensi, PWA manifest | `chore(pwa): add manifest and network-first service worker` |

---

## 4. Sinkronisasi dengan `main` Sebelum Pull Request

Sebelum membuka Pull Request (PR), pastikan branch Anda sudah disinkronkan dengan `main` terbaru untuk menghindari *merge conflict*:

```bash
git fetch origin
git rebase origin/main
# (Jika terjadi konflik, selesaikan file konflik lalu jalankan: git add . && git rebase --continue)
```

---

## 5. Quality Gate Sebelum Commit & Push

Pastikan semua pengecekan lolos sebelum melakukan commit/push ke remote:

```bash
cd frontend
npm run typecheck
npm run build
```

Pastikan juga:
- Tidak ada file `.env`, rahasia, `node_modules/`, atau folder build (`dist/`, `target/`) yang ikut ter-commit.
- Semua file source baru memiliki header copyright proyek.
- Tidak ada API/paket *deprecated* yang diperkenalkan.

---

## 6. Alur Pull Request (PR) & Review
1. Push branch Anda ke remote:
   ```bash
   git push -u origin <namaOrang>/feature/<deskripsi-singkat>
   ```
2. Buka Pull Request menuju **`main`** dengan menyertakan:
   - Ringkasan perubahan yang dikerjakan.
   - Screenshot/rekaman singkat untuk perubahan UI (Dark & Light Mode / Mobile).
   - Konfirmasi bahwa `npm run typecheck` dan `npm run build` sudah lulus.
3. Setelah di-review dan di-merge ke `main`, hapus branch lokal/remote yang sudah selesai agar repositori tetap rapi.

---

## 7. Aturan Khusus untuk AI Coding Assistant
- **Selalu cek branch aktif** sebelum memulai pekerjaan dan buat branch baru dari `main` sesuai format `<namaOrang>/feature/...` atau `<namaOrang>/fix/...`.
- **DILARANG melakukan `git commit` atau `git push` otomatis tanpa instruksi/aba-aba eksplisit dari developer.** Setelah pekerjaan selesai & diverifikasi, beri tahu developer bahwa perubahan sudah *ready* untuk di-review/commit.
- **DILARANG melakukan force-push (`git push --force`) ke `main`.**

