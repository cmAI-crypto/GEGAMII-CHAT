
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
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

// Firebase Config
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

// Providers
const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

// Show messages
function showMessage(text, uid, email, timestamp, displayName) {
  const box = document.createElement("div");
  box.className = "message";

  if (uid === currentUser.uid) {
    box.classList.add("mine");
  }

  const sender = document.createElement("div");
  sender.className = "sender";
  sender.textContent = displayName || email || "Guest";

  const content = document.createElement("div");
  content.textContent = text;

  const time = document.createElement("div");
  time.className = "time";

  if (timestamp?.toDate) {
    time.textContent = timestamp.toDate().toLocaleTimeString(
      "id-ID",
      { hour: "2-digit", minute: "2-digit" }
    );
  }

  box.append(sender, content, time);
  messages.appendChild(box);
}

// Send message
async function sendMessage(text) {
  if (!currentUser) return;

  await addDoc(collection(db, "messages"), {
    text,
    uid: currentUser.uid,
    email: currentUser.email || "",
    displayName: currentUser.displayName || "Guest",
    createdAt: serverTimestamp()
  });
}

// Chat submit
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

// Guest Login
document.getElementById("guestBtn")
  .addEventListener("click", async () => {
    try {
      await signInAnonymously(auth);
    } catch (error) {
      alert("Guest login gagal: " + error.message);
    }
  });

// Google Login
document.getElementById("googleBtn")
  .addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      alert("Google login gagal: " + error.message);
    }
  });

// Facebook Login
document.getElementById("facebookBtn")
  .addEventListener("click", async () => {
    try {
      await signInWithPopup(auth, facebookProvider);
    } catch (error) {
      alert("Facebook login gagal: " + error.message);
    }
  });

// Auth state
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
        data.createdAt,
        data.displayName
      );
    });

    messages.scrollTop = messages.scrollHeight;
  }, (error) => {
    console.error("Chat listener error:", error);
  });
});

// Register
document.getElementById("registerBtn")
  .addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert(error.message);
    }
  });

// Email login
document.getElementById("loginBtn")
  .addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      alert(error.message);
    }
  });

// Logout
document.getElementById("logoutBtn")
  .addEventListener("click", async () => {
    try {
      await signOut(auth);
    } catch (error) {
      alert("Logout gagal: " + error.message);
    }
  });
