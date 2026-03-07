import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"
import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"
import { socketAuth } from "./middleware/socketAuth.js"
import { generateToken } from "./auth.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app = express()

// app.use(cors({
//   origin: process.env.FRONTEND_URL
// }))

app.use(cors())
app.use(express.static(".")) 
const server = http.createServer(app)

const io = new Server(server, {
  path: "/content",
  cors: {
    origin: "*",
    methods: ["GET","POST"]
  }
})

/* AUTH MIDDLEWARE */
io.use(socketAuth)

io.on("connection", (socket) => {

  console.log("User connected:", socket.user.id)

  socket.on("send_message", (data) => {

    io.emit("receive_message", {
      user: socket.user.id,
      message: data.message
    })

  })

  socket.on("disconnect", () => {
    console.log("User disconnected")
  })

})

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Socket.IO Server is running",
    socketPath: "/content"
  })
})

// Gunakan URL berbeda untuk melihat teks agar tidak konflik dengan Socket.io
app.get("/test-content", (req, res) => {
  res.send("<h1>Server is Live</h1><p>Gunakan path <b>/content</b> untuk koneksi Socket.io di client.</p>")
})

// Route khusus untuk testing login (Mendapatkan Token)
app.get("/login", (req, res) => {
  const token = generateToken({ id: "user_" + Math.floor(Math.random() * 1000), name: "Test User" })
  res.json({ token })
})

server.listen(process.env.PORT, () => {
  console.log("Server running on port", process.env.PORT)
}).on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Error: Port ${process.env.PORT} sudah digunakan oleh proses lain.`)
    process.exit(1)
  } else {
    console.error("Server Error:", err)
  }
})