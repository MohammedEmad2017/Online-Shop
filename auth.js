import { Storage } from "./storage.js";
import { toast } from "./ui.js";

const USERS = "nova.users";
const SESSION = "nova.session";

export const Auth = {
  currentUser() { return Storage.get(SESSION, null); },

  register({ name, email, password }) {
    if (!name || name.length < 2) throw new Error("Please enter your name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Please enter a valid email");
    if (!password || password.length < 6) throw new Error("Password must be at least 6 characters");

    const users = Storage.get(USERS, []);
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      throw new Error("An account with this email already exists");

    const user = { id: crypto.randomUUID(), name, email, password };
    users.push(user);
    Storage.set(USERS, users);
    Storage.set(SESSION, { id: user.id, name, email });
    return user;
  },

  login(email, password) {
    const users = Storage.get(USERS, []);
    const u = users.find(x => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
    if (!u) throw new Error("Invalid email or password");
    Storage.set(SESSION, { id: u.id, name: u.name, email: u.email });
    return u;
  },

  logout() {
    Storage.remove(SESSION);
    toast("Signed out");
  },

  requireGuest(redirect = "index.html") {
    if (this.currentUser()) location.href = redirect;
  }
};

// Bind a generic auth form: form with [data-auth-form] attribute = "login" | "register"
export function bindAuthForm(formEl, errEl) {
  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    errEl.textContent = "";
    const fd = new FormData(formEl);
    try {
      if (formEl.dataset.authForm === "login") {
        Auth.login(fd.get("email"), fd.get("password"));
        toast("Welcome back!");
      } else {
        Auth.register({
          name: fd.get("name"),
          email: fd.get("email"),
          password: fd.get("password")
        });
        toast("Account created!");
      }
      setTimeout(() => { location.href = "index.html"; }, 400);
    } catch (err) {
      errEl.textContent = err.message;
    }
  });
}
