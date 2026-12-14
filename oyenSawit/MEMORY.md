# MEMORY — OyenSawit

> Kondisi terkini. Riwayat ada di `LOG.md`. Terakhir diperbarui: 2026-12-14.

## Ringkasan
- Channel **OyenSawit** (dulu YapingRingan): video sejarah dan penjelasan **sawit**, dibagi per bab. Format landscape 1920×1080.
- Keito merekam narasi sendiri. Claude membuat visual, musik, SFX, thumbnail, judul dan deskripsi, serta membantu riset dan cek fakta naskah.
- Rekaman mentah: `/Volumes/SSD/Project Pribadi/konten`. Hasil jadi: `/Volumes/SSD/Project Pribadi/konten claude` (di Mac Keito).

## Aturan naskah (wajib)
- Setiap fakta diberi atribusi yang diucapkan ("menurut ..."). Daftar sumber bertaut masuk deskripsi video.
- Keito: "aku gak mencari keseimbangan, yang aku cari fakta." Tidak menggiring opini, tidak memakai kata penilai.
- Kritik ke pemerintah boleh, asal faktual.
- Kalau menyangkut **Presiden**: tulis sumbernya di dalam naskah (judul artikel, media, hari, tanggal, jam).
- Cek ulang angka dan nama. Pernah ada kesalahan soal NASA dan Bank Dunia yang ditangkap Keito. Kalau sumber tidak jelas, katakan tidak jelas.
- Bahasa Indonesia umum, tanpa gaul. Kalimat jangan berbelit (Keito pernah protes "kalimatnya acak-acakan").
- Naskah diedit di **Claude Doc** (panel kanan). Pindah ke **Obsidian** hanya setelah Keito bilang **"fix"**.
- Di Doc: bagian naskah tanpa tanda baca jeda. Sumber dan catatan akurasi di bagian "Untuk Deskripsi Video (tidak dibaca)".

## Aturan video
- Contoh untuk mencoba gaya cukup **15–30 detik**. Render penuh hanya kalau diminta.
- Suara selalu rekaman Keito (tidak TTS). Musik latar wajib. Audio pakai skill **audio-video-mix**.
- Timing kata: Whisper dijalankan Keito di Mac (`whisper-cli`, ggml-small, `-l id -ml 1 -ojf`). Whisper sering salah eja; pakai hanya untuk timing.
- Hindari kebijakan "inauthentic content" YouTube: tiap video punya adegan, props, dan lelucon baru.
- Tidak membuat tokoh orang nyata atau ucapan karangan untuk orang nyata (misalnya Prabowo memeluk sawit, ditolak). Tidak meniru karakter berhak cipta (Doraemon, kucing berkantong perut, ditolak).

## Gaya visual
- **Terpilih: 16-bit Pixel RPG** dengan shading, bayangan, dan palet acuan Stardew Valley. Intro dan outro, plus selingan dialog lucu (teks saja) di antara kalimat narasi supaya tidak terlalu padat.
- Gaya lain yang sudah dicoba (contoh pendek, dari folder lemo-opuscar): 60s Spy Title, Halftone Dossier (pernah full), Sci-Fi Sitcom Toon, Stone Lithograph, 1950s UPA, Jack Kirby 70s versi 3D. Gaya stickman doodle dan pastel ada di skill video-doodle dan video-sinematik-pastel.

## Karakter tetap
Character guide: https://claude.ai/artifact/EKHJ2aj4BSR8eYWYFnuxpa · gambar di `aset/oyen-bibit/` · palet di `aset/oyen-bibit/palette.json`.
- **Oyen:** kucing oranye gemuk, perut krem, **peci hitam** (trapesium, satu garis kilap), pipi merona. Si penanya yang mewakili penonton: penasaran, santai, iseng. Sprite 24×28 piksel. Bunyi ketik 900 Hz.
- **Bibit:** bibit sawit dalam pot terakota berkaki, **tepat dua daun**, keturunan 4 pohon Kebun Raya Bogor (1848). Polos, sedikit sombong, gampang panik, biasanya memberi punchline. Sprite 18×26. Bunyi ketik 1.500 Hz.
- Dialog: teks saja dengan bunyi ketik "titititi" yang **harus terdengar jelas**. Kamera zoom pelan ke mereka saat mengobrol. Satu selingan = dua baris. Mereka tidak membawa fakta baru dan tidak memihak.
- Larangan: Oyen tanpa peci, peci bukan hitam, kantong perut, Oyen biru, Bibit lebih dari dua daun.

## Mesin Pixel RPG (`render/`)
- `rpg2/engine.js` (framebuffer 384×216 diperbesar 5×, palet ramp), `rpg2/art.js` (latar, props, Oyen, Bibit, NPC, potret, kotak dialog), `rpg2/film.js` (adegan Bab 1), `font.js`.
- `rpg2.html` + `render.mjs` (Playwright Chrome, `PAGE=rpg2.html node render.mjs PORT out.mp4 t0 t1 24`), `stills.mjs` untuk cek frame, `run_r2.sh` render 2 bagian paralel.
- `r2_events.json` = waktu adegan, dialog, SFX untuk audio. `words.json` = timing Whisper Bab 1. `thumb.html` + `rpg2/thumb.js` = thumbnail. `guide.html` = gambar character guide.
- Font tidak punya `&` dan `"`: tulis "dan".

## Status
- **Bab 1 (sejarah asal sawit), Pixel RPG versi 2: selesai** (3:36). Ada thumbnail A/B/C untuk tes A/B (`aset/thumbnail-*.jpg`), judul, deskripsi dengan tautan sumber, dan hashtag.
- **Bagian 2 "Drama sawit"** (kronologi kontroversi, rebutan antar pihak, kebakaran): naskah sedang dikerjakan di Claude Doc. Formatnya akan bercerita; ide "Uji Nyali" (narator horor plus tokoh yang bercanda) menunggu keputusan Keito.

## To-do
- [ ] Keito cek rekaman: tahun **1911** (Whisper mendengar "1919").
- [ ] Angka USDA 58% vs ucapan "hampir 60 persen" dan thumbnail "60%".
- [ ] Putuskan format Bagian 2.
- [ ] Jadikan mesin Pixel RPG sebuah skill (usulan).
- [ ] Sinkronkan naskah ke Obsidian setelah "fix".

## Catatan sumber
- Artikel Tirto memuat salah ketik "1884"; sumber lain menyebut 1848.
- Databoks berbayar; GoodStats sebagai cadangan.
