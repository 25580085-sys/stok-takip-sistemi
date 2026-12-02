# Stok Takip Sistemi

Node.js, Express ve MongoDB ile geliştirilen bir stok takip uygulaması. Ürün adı, ürün kodu, kategori ve stok adedi girerek ürün ekleyebilir, kayıtları listeleyebilir, düzenleyebilir ve silebilirsiniz. Ürün kodu benzersizdir.

## Yerelde çalıştırma

1. [Node.js](https://nodejs.org/en/download) ve [MongoDB Community Server](https://www.mongodb.com/try/download/community) kurun. MongoDB hizmetinin çalıştığından emin olun.
2. `package.json` dosyasının bulunduğu klasörde şu komutları çalıştırın.

   ```sh
   npm ci
   npm start
   ```

3. Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açın.

Varsayılan MongoDB adresi `mongodb://127.0.0.1:27017` şeklindedir. Farklı bir adres kullanmak için `.env.example` dosyasını `.env` olarak kopyalayıp `MONGO_URI` değerini düzenleyin. Uygulama `stok_takip` veritabanındaki `urunler` koleksiyonunu kullanır.

## API

| Yöntem | Adres | MongoDB işlemi |
| --- | --- | --- |
| GET | `/api/urunler` | `find` ile listele |
| POST | `/api/urunler` | `insertOne` ile ekle |
| PUT | `/api/urunler/:id` | `updateOne` ile güncelle |
| DELETE | `/api/urunler/:id` | `deleteOne` ile sil |

## Örnek kullanım

1. Ürün adı **USB Bellek**, kodu **USB-01**, kategorisi **Depolama**, adedi **12** olan bir kayıt ekleyin.
2. Sayfayı yenileyip ürünün listede kaldığını kontrol edin.
3. **Düzenle** düğmesine basıp adedi **8** yapın ve **Güncelle** düğmesine basın.
4. **Sil** düğmesine basıp işlemi onaylayın.
