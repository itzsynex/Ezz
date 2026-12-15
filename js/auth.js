// Ezz.io authentication (Supabase). Used by login.html, signup.html and the dashboard (index.html).
(function () {
  const page = document.body.dataset.page;
  const sb = window.sb;
  const $ = (id) => document.getElementById(id);
  const base = () => new URL(".", location.href).href;
  const strongPw = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
  const bad = (m) => { const e = new Error(m); e.local = true; return e; };

  function msg(e) {
    if (e && e.local) return e.message;
    const m = (e && e.message) || "";
    if (/Email not confirmed/i.test(m)) return "Please verify your email first. Check your inbox.";
    if (/Failed to fetch|NetworkError/i.test(m)) return "Network problem. Check your internet and try again.";
    if (/different from the old/i.test(m)) return "Choose a password you have not used before.";
    return EZZ.friendlyError(e);
  }

  // ---------- Dashboard guard (index.html) ----------
  if (page === "dashboard") {
    const toLogin = () => location.replace("login.html");
    if (!sb) { toLogin(); return; }
    sb.auth.getSession().then(({ data }) => {
      if (!data.session) { toLogin(); return; }
      document.documentElement.style.visibility = "";
      const mail = $("sideMail");
      if (mail) mail.textContent = data.session.user.email || "Signed in";
    }).catch(toLogin);
    sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT") toLogin(); });
    const out = $("logoutBtn");
    if (out) out.addEventListener("click", async () => {
      try { await sb.auth.signOut(); } finally { toLogin(); }
    });
    return;
  }

  // ---------- Login / signup pages ----------
  const notice = $("configNotice");
  if (notice && !window.EZZ_CONFIGURED) notice.hidden = false;

  async function guarded(btn, text, errEl, fn) {
    errEl.textContent = "";
    EZZ.busy(btn, true, text);
    try { await fn(); } catch (e) { errEl.textContent = msg(e); } finally { EZZ.busy(btn, false); }
  }
  const needClient = () => { if (!sb) throw bad("Supabase is not configured yet."); };

  // Switch between login / forgot / reset views
  const views = [...document.querySelectorAll("[data-view]")];
  const show = (v) => views.forEach((s) => (s.hidden = s.dataset.view !== v));
  document.querySelectorAll("[data-goto]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); show(a.dataset.goto); }));

  const recovery = /type=recovery/.test(location.hash);
  if (recovery && $("resetForm")) show("reset");
  if (sb) {
    sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY" && $("resetForm")) show("reset"); });
    sb.auth.getSession().then(({ data }) => {
      if (data.session && !recovery) location.replace("index.html");
    });
  }
  const urlErr = new URLSearchParams(location.search).get("error_description");
  if (urlErr) EZZ.toast("Sign-in failed. Please try again.", "error");

  // Discord / Google
  document.querySelectorAll("[data-provider]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      if (!sb) return EZZ.toast("Supabase is not configured yet.", "error");
      const provider = btn.dataset.provider;
      const options = { redirectTo: base() + "index.html" };
      if (provider === "discord") options.scopes = "identify email";
      const { error } = await sb.auth.signInWithOAuth({ provider, options });
      if (error) EZZ.toast(msg(error), "error");
    }));

  // Log in
  const loginForm = $("loginForm");
  if (loginForm) loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    guarded(loginForm.querySelector("button[type=submit]"), "Logging in...", $("loginErr"), async () => {
      const email = $("loginEmail").value.trim(), password = $("loginPw").value;
      if (!EZZ.isValidEmail(email)) throw bad("Enter a valid email.");
      if (!password) throw bad("Enter your password.");
      needClient();
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      location.replace("index.html");
    });
  });

  // Forgot password
  const forgotForm = $("forgotForm");
  if (forgotForm) forgotForm.addEventListener("submit", (e) => {
    e.preventDefault();
    guarded(forgotForm.querySelector("button[type=submit]"), "Sending...", $("forgotErr"), async () => {
      const email = $("forgotEmail").value.trim();
      if (!EZZ.isValidEmail(email)) throw bad("Enter a valid email.");
      needClient();
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: base() + "login.html" });
      if (error) throw error;
      EZZ.toast("If that email exists, a reset link is on its way.", "success");
    });
  });

  // Reset password
  const resetForm = $("resetForm");
  if (resetForm) resetForm.addEventListener("submit", (e) => {
    e.preventDefault();
    guarded(resetForm.querySelector("button[type=submit]"), "Saving...", $("resetErr"), async () => {
      const pw = $("resetPw").value;
      if (!strongPw(pw)) throw bad("Password needs 8+ characters with letters and numbers.");
      if (pw !== $("resetPw2").value) throw bad("Passwords do not match.");
      needClient();
      const { error } = await sb.auth.updateUser({ password: pw });
      if (error) throw error;
      EZZ.toast("Password updated!", "success");
      setTimeout(() => location.replace("index.html"), 1200);
    });
  });

  // Sign up
  const signupForm = $("signupForm");
  if (signupForm) {
    const hint = $("userHint"), userIn = $("suUser");
    userIn.addEventListener("input", () => {
      userIn.value = userIn.value.toLowerCase();
      const v = userIn.value.trim();
      const ok = /^[a-z0-9_]{3,20}$/.test(v);
      hint.className = "hint " + (!v ? "" : ok ? "good" : "bad");
      hint.textContent = !v ? "" : ok ? "Looks good." : "3-20 characters: a-z, 0-9 and underscore only.";
    });
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      guarded(signupForm.querySelector("button[type=submit]"), "Creating account...", $("signupErr"), async () => {
        const username = userIn.value.trim().toLowerCase();
        const email = $("suEmail").value.trim(), pw = $("suPw").value;
        if (!/^[a-z0-9_]{3,20}$/.test(username)) throw bad("Username must be 3-20 characters: letters, numbers or underscore.");
        if (!EZZ.isValidEmail(email)) throw bad("Enter a valid email.");
        if (!strongPw(pw)) throw bad("Password needs 8+ characters with letters and numbers.");
        if (pw !== $("suPw2").value) throw bad("Passwords do not match.");
        needClient();
        const { data, error } = await sb.auth.signUp({
          email, password: pw,
          options: { data: { username }, emailRedirectTo: base() + "login.html" }
        });
        if (error) throw error;
        if (data.user && data.user.identities && data.user.identities.length === 0)
          throw bad("This email is already registered. Try logging in.");
        if (data.session) { location.replace("index.html"); return; }
        $("verifyEmail").textContent = email;
        signupForm.hidden = true;
        $("verifyBox").hidden = false;
      });
    });
  }
})();
                                
