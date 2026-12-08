/* ==========================================================================
   NACIPAZ — Formulário Nativo da Página Participe (Sem iframe / Sem Erro 401)
   ========================================================================== */

(function () {
  const form = document.getElementById("participation-form");
  if (!form) return;

  const config = window.NACIPAZ_CONFIG || {};
  const categoryField = document.getElementById("category");
  const branches = Array.from(document.querySelectorAll(".branch"));
  const statusBox = document.getElementById("status");
  const submitBtn = document.getElementById("submit-button");
  const formSection = document.getElementById("form-section");
  const successSection = document.getElementById("success-section");
  const demoNote = document.getElementById("participe-demo-note");

  function updateBranch(shouldScroll) {
    const selected = categoryField.value;
    let activeBranch = null;
    branches.forEach((branch) => {
      const active = branch.dataset.category === selected;
      branch.hidden = !active;
      if (active) activeBranch = branch;
      branch.querySelectorAll("input, textarea").forEach((field) => {
        field.disabled = !active;
        field.required = active && field.dataset.required === "true";
        if (!active) field.value = "";
      });
    });
    if (shouldScroll && activeBranch) {
      activeBranch.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  categoryField.addEventListener("change", () => updateBranch(true));
  updateBranch(false);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    statusBox.textContent = "";

    if (!form.reportValidity()) return;

    const email = document.getElementById("email").value.trim();
    const whatsapp = document.getElementById("whatsapp").value.trim();
    if (!email && !whatsapp) {
      statusBox.textContent = "Informe pelo menos um contato: e-mail ou WhatsApp.";
      return;
    }

    const activeBranch = branches.find((b) => !b.hidden);
    const message = activeBranch
      ? Array.from(activeBranch.querySelectorAll("input, textarea"))
          .map((field) => ({ label: field.dataset.label, value: field.value.trim() }))
          .filter((item) => item.value)
          .map((item) => `${item.label}: ${item.value}`)
          .join("\n")
      : "";

    const payload = {
      category: categoryField.value,
      name: document.getElementById("name").value.trim(),
      email,
      whatsapp,
      message,
      website: document.getElementById("website").value
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando...";

    try {
      if (!config.PARTICIPE_API_URL) {
        await new Promise((r) => setTimeout(r, 450));
        formSection.hidden = true;
        successSection.hidden = false;
        if (demoNote) demoNote.hidden = false;
        formSection.closest(".form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      const resp = await fetch(config.PARTICIPE_API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const result = await resp.json();

      if (result && result.ok) {
        formSection.hidden = true;
        successSection.hidden = false;
        if (demoNote) demoNote.hidden = true;
        formSection.closest(".form-card")?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (typeof gtag === "function") {
          gtag("event", "generate_lead", {
            form_name: "participacao_nacipaz",
            page_location: window.location.href
          });
        }
      } else {
        statusBox.textContent = (result && result.message) || "Não foi possível enviar agora. Tente novamente.";
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar mensagem";
      }
    } catch (err) {
      statusBox.textContent = "Erro de conexão. Tente novamente em alguns instantes.";
      submitBtn.disabled = false;
      submitBtn.textContent = "Enviar mensagem";
    }
  });
})();
