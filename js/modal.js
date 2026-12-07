// Arxitektura auditiga yozilish modali
document.addEventListener("DOMContentLoaded", () => {
  const modal = document.getElementById("auditModal");
  const openBtns = document.querySelectorAll(".open-modal-btn");
  const closeBtn = document.getElementById("closeModalBtn");
  const form = document.getElementById("auditForm");
  const successBox = document.getElementById("modalSuccess");

  if (!modal) return;

  const openModal = () => {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  };

  const closeModal = () => {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  };

  openBtns.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  // Forma maydonlarini (label + qiymat) yig'ish
  const collectFields = () => {
    const fields = [];
    Array.from(form.elements).forEach((el) => {
      if (!el.name && !el.id) return;
      if (["submit", "button", "reset", "hidden"].includes(el.type)) return;
      if (el.tagName === "BUTTON") return;
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;

      let value = el.value;
      if (el.tagName === "SELECT" && el.selectedIndex >= 0) {
        value = el.options[el.selectedIndex].text;
      }

      const labelEl = el.id ? form.querySelector(`label[for="${el.id}"]`) : null;
      const label = labelEl ? labelEl.textContent.trim() : el.name || el.id;

      fields.push({ key: el.name || el.id, label, value: String(value).trim() });
    });
    return fields;
  };

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const btnText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Yuborilmoqda...";
      }

      try {
        const res = await fetch("/api/audit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fields: collectFields() }),
        });
        if (!res.ok) throw new Error("Server xatosi: " + res.status);

        form.hidden = true;
        if (successBox) successBox.hidden = false;

        setTimeout(() => {
          closeModal();
          form.reset();
          form.hidden = false;
          if (successBox) successBox.hidden = true;
        }, 2500);
      } catch (err) {
        console.error(err);
        alert("Yuborib bo'lmadi. Iltimos, qayta urinib ko'ring.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = btnText;
        }
      }
    });
  }
});