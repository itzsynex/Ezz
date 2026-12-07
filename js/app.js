// EZZ.io shared app helpers

const EZZ = {
  $: (selector, root = document) =>
    root.querySelector(selector),

  $$: (selector, root = document) =>
    [...root.querySelectorAll(selector)],

  toast(message, type = "info") {
    let container = document.getElementById("toasts");

    if (!container) {
      container = document.createElement("div");
      container.id = "toasts";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast " + type;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("out");
      setTimeout(() => toast.remove(), 500);
    }, 3000);
  },

  busy(button, loading, text = "Please wait...") {
    if (!button) return;

    if (loading) {
      button.dataset.originalText = button.textContent;
      button.textContent = text;
      button.disabled = true;
    } else {
      button.textContent =
        button.dataset.originalText || button.textContent;
      button.disabled = false;
    }
  },

  base() {
    return new URL(".", window.location.href).href;
  },

  friendlyError(error) {
    const message = error?.message || "";

    if (message.includes("Invalid login credentials"))
      return "Email or password is incorrect.";

    if (message.includes("already registered"))
      return "This email is already registered. Try logging in.";

    if (message.includes("Password should be"))
      return "Please use a stronger password.";

    if (message.includes("rate limit"))
      return "Too many attempts. Please try again later.";

    return "Something went wrong. Please try again.";
  },

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
};

window.EZZ = EZZ;
