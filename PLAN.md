# PLAN — GiveQuiet × Fireworks Nexus

> Rencana ditulis 13 Dec 2026 (prep). Implementasi dimulai
> **15 Dec 2026 00:00 WIB** dan submit video demo 2–4 menit sebelum
> **22 Dec 2026 00:00 WIB**. Indie, solo. Code baru; konsep GiveQuiet
> dipakai ulang sebagai ide saja.

## 1. Masalah & ide

Banyak orang ingin memberi/menerima bantuan kecil, tapi malu, takut dihakimi,
atau takut data pribadinya tersebar. GiveQuiet memisahkan identitas dari
transaksi kebaikan:

1. Pemberi menawarkan bantuan (barang, makanan, jasa kecil, dana terbatas)
   tanpa nama publik.
2. Penerima menyampaikan kebutuhan tanpa nama publik.
3. Sistem mencocokkan secara anonim, menyaring penyalahgunaan, lalu menerbitkan
   kode serah-terima sekali pakai.
4. Serah-terima terkonfirmasi dengan kode — kedua pihak tetap tidak saling
   mengetahui identitas.

## 2. Arsitektur (rencana, belum dibangun)

```text
[Pemberi] ─┐
           ├─> Intake anonim (form/chat) ─> Normalisasi kebutuhan/penawaran
[Penerima] ┘                                      │
                                                  v
                              ┌───────────────────────────────────┐
                              │  Fireworks Nexus Auto (open       │
                              │  weights) — inferensi model:      │
                              │  • ekstraksi kategori & urgensi   │
                              │  • matching semantik              │
                              │  • safety / anti-fraud screening  │
                              │  • ringkasan anonim untuk lawan   │
                              └───────────────────────────────────┘
                                                  │
                        ┌─────────────────────────┼─────────────────────────┐
                        v                         v                         v
                 Skor kecocokan           Keputusan safety         Ringkasan anonim
                 (kategori, lokasi        (lolos / tinjau /        (tanpa nama, tanpa
                  kasar, waktu)            tolak + alasan)          kontak langsung)
                        └─────────────────────────┼─────────────────────────┘
                                                  v
                              Kode serah-terima sekali pakai
                              + konfirmasi selesai / laporan masalah
```

### Peran Nexus model inference

- **Intake understanding:** mengubah teks bebas (Bahasa Indonesia campur slang)
  menjadi struktur: kategori, jumlah, lokasi kasar (kecamatan/kota, bukan alamat
  persis), jendela waktu, urgensi.
- **Matching:** menilai kecocokan semantik penawaran ↔ kebutuhan di luar kata
  kunci persis (mis. "beras 5 kg" ↔ "butuh bahan pokok"), dengan alasan singkat
  yang bisa ditampilkan ke pengguna tanpa membuka identitas.
- **Safety screening:** mendeteksi pola penipuan, permintaan berbahaya,
  permintaan data pribadi, spam/duplikat, dan bahasa kasar; keluaran berupa
  keputusan + alasan terstruktur untuk ditinjau.
- **Anonymized summary:** menulis ulang deskripsi agar tidak mengandung nama,
  nomor HP, alamat persis, atau penanda identitas lain sebelum diteruskan.

Prinsip: model memberi saran terstruktur; keputusan akhir (terbit kode,
tolak, eskalasi) tetap aturan deterministik di aplikasi, supaya demo bisa
diaudit dan tidak bergantung penuh pada keluaran bebas model.

### Komponen aplikasi (dibangun mulai 15 Dec)

- `src/index.js` — entry point aplikasi/demo.
- `src/nexus.js` — klien inferensi Fireworks Nexus Auto open weights
  (konfigurasi lewat `.env`, secret tidak pernah di-commit).
- `src/matching.js` — skor kecocokan + alasan.
- `src/safety.js` — screening + redaksi identitas.
- Penyimpanan demo: data contoh lokal/seed untuk video; jangan pakai data
  pribadi nyata di demo.
- UI demo: satu alur utuh pemberi → penerima → kode serah-terima, cukup untuk
  video 2–4 menit; utamakan kejelasan daripada fitur banyak.

### Privasi & keamanan (non-negotiable)

- Tidak menampilkan nama, nomor HP, email, atau alamat persis antar-pengguna.
- Lokasi hanya kasar; titik temu disepakati lewat ringkasan anonim/kode.
- Kode serah-terima sekali pakai, kedaluwarsa, tidak bisa ditebak dari data publik.
- Log demo tanpa secret dan tanpa data pribadi nyata.
- Kasus safety yang meragukan → tinjau manual / tolak, bukan lolos otomatis.

## 3. Milestone harian 15–22 Dec 2026 (WIB)

| Tanggal | Fokus | Hasil yang harus terlihat |
|---|---|---|
| **15 Dec** | Kickoff build (mulai 00:00 WIB). Setup repo dari scaffold, hubungkan Nexus, uji 1 panggilan inferensi. | Panggilan model pertama berhasil; struktur data intake ditetapkan. |
| **16 Dec** | Intake anonim + ekstraksi terstruktur via Nexus. | Teks bebas → JSON kategori/urgensi/lokasi kasar. |
| **17 Dec** | Matching semantik + skor + alasan anonim. | Pasangan contoh cocok dengan alasan yang masuk akal. |
| **18 Dec** | Safety screening + redaksi identitas. | Contoh fraud/permintaan data pribadi tertahan; ringkasan bersih dari identitas. |
| **19 Dec** | Kode serah-terima sekali pakai + konfirmasi selesai. | Alur utuh pemberi→penerima→kode→selesai jalan end-to-end. |
| **20 Dec** | UI demo + data seed + poles alur; bekukan fitur. | Demo stabil untuk direkam; tidak ada fitur baru setelah ini kecuali bugfix. |
| **21 Dec** | Rekam video demo 2–4 menit, edit, cek audio/teks, siapkan teks submit. | Video final + deskripsi submit siap, masih ada buffer. |
| **22 Dec** | **Deadline submit sebelum 00:00 WIB** — artinya submit selesai paling lambat malam 21 Dec. | Submission terkirim; simpan bukti/konfirmasi. |

Catatan jadwal: karena deadline 22 Dec 00:00 WIB, target internal adalah
**submit pada 21 Dec**, bukan menunggu 22 Dec.

## 4. Outline video demo (2–4 menit)

1. **0:00–0:25 — Masalah:** ingin memberi/menerima tanpa membuka identitas;
   perkenalkan GiveQuiet dalam satu kalimat.
2. **0:25–0:55 — Pemberi:** buat penawaran anonim (teks bebas Bahasa Indonesia).
3. **0:55–1:25 — Penerima:** buat kebutuhan anonim; tunjukkan ekstraksi
   terstruktur oleh Nexus (kategori, urgensi, lokasi kasar).
4. **1:25–2:00 — Matching:** sistem menampilkan kecocokan + alasan anonim;
   tekankan tidak ada nama/kontak yang terlihat.
5. **2:00–2:35 — Safety:** contoh permintaan mencurigakan tertahan/diredaksi;
   jelaskan peran Nexus screening + aturan deterministik.
6. **2:35–3:10 — Serah-terima:** kode sekali pakai diterbitkan, dikonfirmasi,
   status selesai.
7. **3:10–3:30 — Penutup:** dibangun baru selama event dengan Fireworks Nexus
   Auto open weights, Indie solo; langkah berikutnya singkat.

Aturan rekam: data contoh fiktif saja, tanpa secret di layar, tanpa notifikasi
pribadi, resolusi teks terbaca, durasi akhir dicek 2:00–4:00.

## 5. Risiko & mitigasi

- **Akses/kuota Nexus terlambat** → uji panggilan pertama di 15 Dec pagi;
  siapkan data contoh agar matching/safety tetap bisa didemo.
- **Keluaran model tidak konsisten** → minta keluaran terstruktur, validasi
  skema, fallback aturan deterministik.
- **Scope melebar** → satu alur utuh saja; fitur lain masuk daftar "setelah event".
- **Video mepet deadline** → rekam 21 Dec, submit hari yang sama.
