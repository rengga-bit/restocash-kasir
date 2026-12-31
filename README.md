# RestoCash

Aplikasi kasir web installable untuk pencatatan transaksi serta rekap penjualan makanan dan minuman. Produk dan transaksi disimpan di penyimpanan browser perangkat yang digunakan.

## Jalankan lokal

Jalankan server web dari folder ini, lalu buka alamat server di browser:

```sh
python3 -m http.server 4173
```

Service worker dan pemasangan PWA memerlukan HTTPS atau `localhost`.

## Pasang di perangkat

- **Android/Chrome:** buka situs, tekan **Pasang Aplikasi** atau pilih **Tambahkan ke layar utama** dari menu browser.
- **iPhone/iPad:** buka situs di Safari, tekan **Bagikan**, lalu **Tambahkan ke Layar Utama**.

Setelah situs pernah dibuka online, tampilan aplikasi dapat dibuka kembali saat offline. Data kasir tetap berada di browser perangkat dan tidak tersinkron otomatis ke perangkat lain.

tambahkan fitur printer untuk nota
