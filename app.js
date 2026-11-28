
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// GANTI KONFIGURASI DI BAWAH DENGAN MILIKMU
const firebaseConfig = {

  apiKey: "AIzaSyCfeWFkH85pzXUw1LTE9XtUEHu3l4ROKjE",

  authDomain: "gegamiichat.firebaseapp.com",

  projectId: "gegamiichat",

  storageBucket: "gegamiichat.firebasestorage.app",

  messagingSenderId: "196303267841",

  appId: "1:196303267841:web:4bc7bef859da369c6e3800",

  measurementId: "G-G7EF57WMKB"

};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messages = document.getElementById("messages");

let currentUser = null;
let unsubscribeMessages = null;

function showMessage(text, uid, email, timestamp) {
  const box = document.createElement("div");
  box.className = "message";

  if (uid === currentUser.uid) {
    box.classList.add("mine");
  }

  const sender = document.createElement("div");
  sender.className = "sender";
  sender.textContent = email || "Pengguna";

  const content = document.createElement("div");
  content.textContent = text;

  const time = document.createElement("div");
  time.className = "time";

  if (timestamp) {
    time.textContent = timestamp.toDate().toLocaleTimeString(
      "id-ID",
      { hour: "2-digit", minute: "2-digit" }
    );
  }

  box.append(sender, content, time);
  messages.appendChild(box);
}

async function sendMessage(text) {
  if (!currentUser) return;

  await addDoc(collection(db, "messages"), {
    text: text,
    uid: currentUser.uid,
    email: currentUser.email || "",
    createdAt: serverTimestamp()
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text || !currentUser) return;

  input.value = "";

  try {
    await sendMessage(text);
  } catch (error) {
    alert("Pesan gagal dikirim: " + error.message);
    input.value = text;
  }
});

onAuthStateChanged(auth, (user) => {
  currentUser = user;

  if (unsubscribeMessages) {
    unsubscribeMessages();
    unsubscribeMessages = null;
  }

  messages.innerHTML = "";

  if (!user) {
    document.getElementById("authPanel").hidden = false;
    document.getElementById("chatPanel").hidden = true;
    return;
  }

  document.getElementById("authPanel").hidden = true;
  document.getElementById("chatPanel").hidden = false;

  const q = query(
    collection(db, "messages"),
    orderBy("createdAt", "asc"),
    limit(100)
  );

  unsubscribeMessages = onSnapshot(q, (snapshot) => {
    messages.innerHTML = "";

    snapshot.forEach((doc) => {
      const data = doc.data();

      showMessage(
        data.text,
        data.uid,
        data.email,
        data.createdAt
      );
    });

    messages.scrollTop = messages.scrollHeight;
  });
});

// Daftar akun
document.getElementById("registerBtn")
  .addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch (error) {
      alert(error.message);
    }
  });

// Login
document.getElementById("loginBtn")
  .addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch (error) {
      alert(error.message);
    }
  });

// Logout
document.getElementById("logoutBtn")
  .addEventListener("click", async () => {
    await signOut(auth);
  });
