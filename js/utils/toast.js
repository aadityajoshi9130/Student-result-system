(() => {
  const getContainer = () => {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    return container;
  };

  window.showToast = (message, type = "info") => {
    const container = getContainer();
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("hide");
    }, 2600);

    setTimeout(() => {
      toast.remove();
    }, 3200);
  };
})();
