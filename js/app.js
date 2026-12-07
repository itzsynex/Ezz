// EZZ.io shared app helpers

const EZZ = {
  $: (selector, root = document) => root.querySelector(selector),

  $$: (selector, root = document) =>
    [...root.querySelectorAll(selector)],

  toast(message, type = "info") {
    let toast = document.querySelector(".ezz-toast");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "ezz-toast";
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.dataset.type = type;
    toast.classList.add("show");

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  },

  setLoading(button, loading, text = "Please wait...") {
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

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
};

window.EZZ = EZZ;
