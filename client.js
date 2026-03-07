const authStatus = document.getElementById("authStatus")
const loginBtn = document.getElementById("loginBtn")
const messagesDiv = document.getElementById("messages")
const input = document.getElementById("msgInput")
const btn = document.getElementById("sendBtn")

let socket;

function connectSocket(token) {
  if (socket) socket.disconnect();

  // Pastikan path "/content" sama dengan yang ada di server.js
  socket = io("https://socket-server-production-443f.up.railway.app", {
    path: "/content",
    auth: {
      apiKey: "PdbwY4stnrV9mto990OGExYdr_unS1FH", // Sebaiknya gunakan env jika di production/Vite
      token: token
    }
  })

  socket.on("connect", () => {
    authStatus.innerText = "Logged In & Connected"
    authStatus.style.color = "green"
    input.disabled = false
    btn.disabled = false
    messagesDiv.innerHTML += "<div><em>Connected to Socket! (via client.js)</em></div>"
  })

  socket.on("connect_error", (err) => {
    console.error("Connection Error:", err.message)
    authStatus.innerText = "Connection Error: " + err.message
    authStatus.style.color = "red"
    messagesDiv.innerHTML += `<div style="color:red"><em>Error: ${err.message}</em></div>`
  })

  socket.on("receive_message", (data) => {
    messagesDiv.innerHTML += `<div><b>${data.user}:</b> ${data.message}</div>`
    messagesDiv.scrollTop = messagesDiv.scrollHeight
  })

  socket.on("disconnect", () => {
    authStatus.innerText = "Disconnected"
    authStatus.style.color = "orange"
  })
}

// Event Listener Login
loginBtn.addEventListener("click", async () => {
  try {
    authStatus.innerText = "Logging in..."
    const response = await fetch("https://socket-server-production-443f.up.railway.app/login")
    const data = await response.json()
    localStorage.setItem("token", data.token)
    authStatus.innerText = "Token obtained! Connecting..."
    connectSocket(data.token)
  } catch (err) {
    authStatus.innerText = "Login Failed: Server Offline?"
    authStatus.style.color = "red"
  }
})

// Auto-connect jika token tersimpan di browser
const savedToken = localStorage.getItem("token")
if (savedToken) {
  connectSocket(savedToken)
}

// Kirim Pesan
btn.addEventListener("click", () => {
  const msg = input.value
  if(!msg) return
  socket.emit("send_message", { message: msg })
  input.value = ""
})

input.addEventListener("keypress", (e) => {
  if(e.key === "Enter") btn.click()
})
