# Helena Drum Tiles (126 BPM)

Game ritme drum minimalis khusus lagu **My Chemical Romance – Helena (drumless)** yang hanya menampilkan 7 pad drum yang benar-benar dimainkan beserta balok (*tiles*) yang jatuh.

## Struktur Folder
```text
helena_drum_project/
├── index.html                   # Halaman utama game
├── css/
│   └── styles.css               # Tampilan minimal tiles & 7 drum pad
├── js/
│   ├── chart.js                 # Pola tab Helena 126 BPM & pembagian bagian lagu
│   ├── audio.js                 # Synthesizer suara drum (Web Audio API)
│   └── game.js                  # Loop tiles jatuh, skor, combo & input
└── assets/
    └── helena_drumless.mp3      # Audio Helena drumless bawaan
```

## Cara Menjalankan
1. Ekstrak file zip ini ke satu folder.
2. Buka `index.html` di browser (Chrome/Edge/Firefox).
3. Tekan **MULAI MAIN** untuk langsung bermain bersama lagu.

## Kontrol Keyboard
- **Crash (Merah):** `Q`
- **Hi-Hat (Biru):** `A` / `J`
- **Kick (Kuning):** `S` / `Spasi`
- **Snare (Cyan):** `D`
- **Tom (Ungu):** `F`
- **Floor (Ungu Tua):** `K`
- **Ride (Oranye):** `L`

## Fitur
- **AUTO:** Memainkan seluruh lagu otomatis untuk latihan/referensi.
- **BPM (`75%`–`110%`):** Mengatur kecepatan lagu.
- **Sync Offset:** Menggeser sinkronisasi audio (±250 ms).
- **Ganti MP3:** Memuat file MP3 asli beresolusi lebih tinggi bila diinginkan.
