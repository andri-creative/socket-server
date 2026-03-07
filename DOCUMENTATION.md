# Dokumentasi Integrasi Socket.IO Server

Server ini menggunakan **Socket.IO** dengan autentikasi API Key dan JWT Token. Semua koneksi harus menggunakan rute kustom `/content`.

## 🌐 Informasi Server
- **URL**: `http://localhost:9080`
- **Path**: `/content`
- **API Key**: `PdbwY4stnrV9mto990OGExYdr_unS1FH`

---

## 📄 HTML / Vanilla JS (Testing)
Ini adalah cara tercepat untuk mengetes server menggunakan file `index.html` dan `client.js`.

```html
<!-- Di index.html -->
<script src="https://cdn.socket.io/4.7.2/socket.io.min.js"></script>
<script src="client.js"></script>
```

```javascript
// Di client.js
const socket = io("http://localhost:9080", {
  path: "/content",
  auth: {
    apiKey: "PdbwY4stnrV9mto990OGExYdr_unS1FH",
    token: "YOUR_TOKEN"
  }
});
```

---

## ⚛️ React / Vite / Next.js
Instalasi: `npm install socket.io-client`

```javascript
import { io } from "socket.io-client";

const socket = io("http://localhost:9080", {
  path: "/content",
  auth: {
    apiKey: "PdbwY4stnrV9mto990OGExYdr_unS1FH",
    token: "YOUR_JWT_TOKEN" // Dapatkan dari endpoint /login
  }
});

socket.on("connect", () => {
  console.log("Terhubung ke server!");
});

// Kirim pesan
socket.emit("send_message", { message: "Halo dari React!" });

// Terima pesan
socket.on("receive_message", (data) => {
  console.log("Pesan baru:", data.message);
});
```

---

## 📱 Flutter (Android & iOS)
Instalasi: Tambahkan `socket_io_client` di `pubspec.yaml`.

```dart
import 'package:socket_io_client/socket_io_client.dart' as IO;

IO.Socket socket = IO.io('http://localhost:9080', 
  IO.OptionBuilder()
    .setTransports(['websocket']) // Sangat disarankan untuk mobile
    .setPath('/content')
    .setAuth({
      'apiKey': 'PdbwY4stnrV9mto990OGExYdr_unS1FH',
      'token': 'YOUR_JWT_TOKEN'
    })
    .build()
);

socket.onConnect((_) {
  print('Terhubung!');
});

// Kirim pesan
socket.emit('send_message', {'message': 'Halo dari Flutter!'});
```

---

## 🤖 Kotlin (Android Native)
Instalasi: `implementation 'io.socket:socket.io-client:2.1.0'`

```kotlin
val opts = IO.Options.builder()
    .setPath("/content")
    .setAuth(mapOf(
        "apiKey" to "PdbwY4stnrV9mto990OGExYdr_unS1FH",
        "token" to "YOUR_JWT_TOKEN"
    ))
    .build()

val socket = IO.socket("http://localhost:9080", opts)

socket.on(Socket.EVENT_CONNECT) {
    println("Terhubung!")
}

// Kirim pesan
val data = JSONObject()
data.put("message", "Halo dari Kotlin!")
socket.emit("send_message", data)
```

---

## 🛠️ Catatan Penting
1. **iOS/Android Emulator**: Jika menggunakan Emulator, ganti `localhost` menjadi IP komputer Anda (misalnya `192.168.1.5`) atau `10.0.2.2` untuk Android Emulator.
2. **CORS**: Server sudah dikonfigurasi `origin: "*"` sehingga aman digunakan di lintas platform.
3. **Transport**: Untuk aplikasi mobile, sangat disarankan memaksa penggunaan `websocket` untuk performa yang lebih stabil.
