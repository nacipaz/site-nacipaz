/* ==========================================================================
   NACIPAZ — Motor Dinâmico de Cursos e Oficinas (Integrável ao Workspace)
   ========================================================================== */

(function () {
  const fullGrid = document.getElementById("courses-grid");
  const homePreviewGrid = document.getElementById("home-courses-preview");
  if (!fullGrid && !homePreviewGrid) return;

  const config = window.NACIPAZ_CONFIG || {};
  const demoBanner = document.getElementById("courses-demo-banner");
  const filterButtons = Array.from(document.querySelectorAll("[data-course-filter]"));
  const modalBackdrop = document.getElementById("course-modal-backdrop");
  const modalCloseBtn = document.getElementById("course-modal-close");
  const modalForm = document.getElementById("course-enroll-form");
  const modalFormWrap = document.getElementById("course-modal-form-wrap");
  const modalSuccessWrap = document.getElementById("course-modal-success");
  const modalStatus = document.getElementById("course-enroll-status");
  const modalSubmitBtn = document.getElementById("course-enroll-submit");

  let allCourses = [];
  let activeFilter = "todos";
  let selectedCourse = null;

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatDateBR(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  // Calcula o estado real do curso combinando statusManual, datas e vagas
  function computeCourseState(course) {
    const manual = (course.statusManual || "automatico").toLowerCase();
    const total = Math.max(0, Number(course.vagasTotais || 0));
    const taken = Math.max(0, Number(course.inscritos || 0));
    const remaining = Math.max(0, total - taken);
    const today = todayISO();

    if (manual === "fechado") {
      return { code: "encerrado", label: "Inscrições encerradas", remaining, total, taken };
    }

    if (manual === "automatico") {
      if (course.dataAbertura && today < course.dataAbertura) {
        return { code: "em_breve", label: `Abre em ${formatDateBR(course.dataAbertura)}`, remaining, total, taken };
      }
      if (course.dataEncerramento && today > course.dataEncerramento) {
        return { code: "encerrado", label: "Inscrições encerradas", remaining, total, taken };
      }
    }

    if (remaining <= 0) {
      if (course.permiteListaEspera) {
        return { code: "lista_espera", label: "Lista de espera", remaining: 0, total, taken };
      }
      return { code: "encerrado", label: "Vagas esgotadas", remaining: 0, total, taken };
    }

    return { code: "aberto", label: "Inscrições abertas", remaining, total, taken };
  }

  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderCourseCard(course, isPreview) {
    const state = computeCourseState(course);
    const pct = state.total > 0 ? Math.min(100, Math.round((state.taken / state.total) * 100)) : 0;

    let cardModifier = "";
    let badgeClass = "badge--open";
    let btnHTML = "";
    let spotsLabel = `${state.remaining} de ${state.total} vagas disponíveis`;

    if (state.code === "aberto") {
      btnHTML = isPreview
        ? `<a class="btn btn--primary" href="cursos.html?curso=${encodeURIComponent(course.id)}">Ver detalhes e inscrever-se</a>`
        : `<button type="button" class="btn btn--primary" data-open-enroll="${escapeHTML(course.id)}">Inscrever-se agora</button>`;
    } else if (state.code === "lista_espera") {
      cardModifier = "course-card--waitlist";
      badgeClass = "badge--waitlist";
      spotsLabel = `Vagas preenchidas (${state.total}/${state.total}) — fila aberta`;
      btnHTML = isPreview
        ? `<a class="btn btn--amber" href="cursos.html?curso=${encodeURIComponent(course.id)}">Entrar na lista de espera</a>`
        : `<button type="button" class="btn btn--amber" data-open-enroll="${escapeHTML(course.id)}">Entrar na lista de espera</button>`;
    } else if (state.code === "em_breve") {
      cardModifier = "course-card--soon";
      badgeClass = "badge--soon";
      spotsLabel = `${state.total} vagas previstas`;
      btnHTML = `<button type="button" class="btn btn--outline" disabled>Abertura em ${escapeHTML(formatDateBR(course.dataAbertura))}</button>`;
    } else {
      cardModifier = "course-card--closed";
      badgeClass = "badge--closed";
      spotsLabel = "Turma encerrada";
      btnHTML = `<button type="button" class="btn btn--outline" disabled>Inscrições encerradas</button>`;
    }

    const deadlineNote =
      state.code === "aberto" && course.dataEncerramento
        ? `<span>Até ${escapeHTML(formatDateBR(course.dataEncerramento))}</span>`
        : "";

    return `
      <article class="course-card ${cardModifier}">
        <div class="course-card__top">
          <span class="course-cat">${escapeHTML(course.categoria)}</span>
          <span class="badge ${badgeClass}">${escapeHTML(state.label)}</span>
        </div>
        <h3>${escapeHTML(course.titulo)}</h3>
        <p class="course-card__desc">${escapeHTML(course.resumo)}</p>
        <ul class="course-meta">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>${escapeHTML(course.diasHorarios)}</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${escapeHTML(course.local)}</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>${escapeHTML(course.publico)}</span>
          </li>
        </ul>
        <div class="spots-box">
          <div class="spots-row">
            <span>${escapeHTML(spotsLabel)}</span>
            ${deadlineNote}
          </div>
          <div class="spots-bar" aria-hidden="true">
            <div class="spots-bar__fill" style="width:${state.code === "encerrado" ? 100 : pct}%"></div>
          </div>
          ${btnHTML}
        </div>
      </article>
    `;
  }

  function renderFullGrid() {
    if (!fullGrid) return;
    const filtered = allCourses.filter((c) => {
      if (activeFilter === "todos") return true;
      return computeCourseState(c).code === activeFilter;
    });

    if (!filtered.length) {
      fullGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <h3>Nenhum curso nesta categoria no momento</h3>
        <p>Novas turmas e oficinas são divulgadas aqui assim que abrimos as inscrições. Você também pode deixar seu interesse na página <a href="participe.html"><strong>Participe</strong></a>.</p>
      </div>`;
      return;
    }

    fullGrid.innerHTML = filtered.map((c) => renderCourseCard(c, false)).join("");
    fullGrid.querySelectorAll("[data-open-enroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const course = allCourses.find((c) => c.id === btn.getAttribute("data-open-enroll"));
        if (course) openModal(course);
      });
    });
  }

  function renderHomePreview() {
    if (!homePreviewGrid) return;
    const priority = { aberto: 1, lista_espera: 2, em_breve: 3, encerrado: 4 };
    const topCourses = [...allCourses]
      .sort((a, b) => priority[computeCourseState(a).code] - priority[computeCourseState(b).code])
      .slice(0, 3);

    homePreviewGrid.innerHTML = topCourses.map((c) => renderCourseCard(c, true)).join("");
  }

  function openModal(course) {
    if (!modalBackdrop || !modalForm) return;
    const state = computeCourseState(course);
    selectedCourse = { course, state };

    document.getElementById("modal-course-title").textContent = course.titulo;
    document.getElementById("modal-course-meta").textContent = `${course.diasHorarios} • ${course.local}`;
    const badgeEl = document.getElementById("modal-course-badge");
    badgeEl.textContent = state.code === "lista_espera" ? "Inscrição em lista de espera" : `Vaga disponível (${state.remaining} restantes)`;
    badgeEl.className = "badge " + (state.code === "lista_espera" ? "badge--waitlist" : "badge--open");

    modalForm.reset();
    modalStatus.textContent = "";
    modalFormWrap.hidden = false;
    modalSuccessWrap.hidden = true;
    modalSubmitBtn.disabled = false;
    modalSubmitBtn.textContent = state.code === "lista_espera" ? "Entrar na lista de espera" : "Confirmar inscrição";

    modalBackdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
    setTimeout(() => document.getElementById("enroll-name")?.focus(), 120);
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    selectedCourse = null;
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalBackdrop.classList.contains("is-open")) closeModal();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-course-filter");
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderFullGrid();
    });
  });

  if (modalForm) {
    modalForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!selectedCourse) return;
      modalStatus.textContent = "";

      const name = document.getElementById("enroll-name").value.trim();
      const whatsapp = document.getElementById("enroll-whatsapp").value.trim();
      const email = document.getElementById("enroll-email").value.trim();
      const neighborhood = document.getElementById("enroll-neighborhood").value.trim();
      const notes = document.getElementById("enroll-notes").value.trim();
      const trap = document.getElementById("enroll-website").value;

      if (!name) {
        modalStatus.textContent = "Informe seu nome completo.";
        return;
      }
      if (!whatsapp && !email) {
        modalStatus.textContent = "Informe pelo menos um contato: WhatsApp ou e-mail.";
        return;
      }

      const payload = {
        action: "enroll",
        courseId: selectedCourse.course.id,
        courseTitle: selectedCourse.course.titulo,
        name,
        whatsapp,
        email,
        neighborhood,
        notes,
        website: trap
      };

      modalSubmitBtn.disabled = true;
      modalSubmitBtn.textContent = "Enviando inscrição...";

      try {
        if (!config.CURSOS_API_URL) {
          // Modo demonstração local (antes de conectar o Apps Script do Workspace)
          await new Promise((r) => setTimeout(r, 500));
          selectedCourse.course.inscritos = Number(selectedCourse.course.inscritos || 0) + 1;
          showEnrollmentSuccess(selectedCourse.state.code === "lista_espera", true);
          renderFullGrid();
          renderHomePreview();
          return;
        }

        // Envio real para o Google Apps Script (text/plain evita preflight CORS)
        const resp = await fetch(config.CURSOS_API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify(payload)
        });
        const data = await resp.json();

        if (data && data.ok) {
          showEnrollmentSuccess(data.status === "lista_espera", false);
          if (typeof gtag === "function") {
            gtag("event", "course_enrollment", {
              course_id: payload.courseId,
              course_title: payload.courseTitle
            });
          }
          await loadCourses();
        } else {
          modalStatus.textContent = (data && data.message) || "Não foi possível concluir a inscrição agora.";
          modalSubmitBtn.disabled = false;
          modalSubmitBtn.textContent = "Tentar novamente";
        }
      } catch (err) {
        modalStatus.textContent = "Erro de conexão. Tente novamente em alguns instantes.";
        modalSubmitBtn.disabled = false;
        modalSubmitBtn.textContent = "Tentar novamente";
      }
    });
  }

  function showEnrollmentSuccess(isWaitlist, isDemo) {
    modalFormWrap.hidden = true;
    modalSuccessWrap.hidden = false;
    document.getElementById("modal-success-title").textContent = isWaitlist
      ? "Você está na lista de espera!"
      : "Inscrição recebida!";
    document.getElementById("modal-success-text").textContent = isWaitlist
      ? "Registramos seu interesse. Caso surja uma vaga ou nova turma, nossa equipe entrará em contato pelo WhatsApp ou e-mail informado."
      : "Recebemos sua inscrição! A equipe da NACIPAZ entrará em contato pelo WhatsApp ou e-mail informado para confirmar os detalhes do início das aulas.";
    const demoNote = document.getElementById("modal-success-demo");
    if (demoNote) demoNote.hidden = !isDemo;
  }

  async function loadCourses() {
    if (!config.CURSOS_API_URL) {
      allCourses = (config.DEMO_CURSOS || []).map((c) => ({ ...c }));
      if (demoBanner) demoBanner.hidden = false;
      renderFullGrid();
      renderHomePreview();
      checkUrlCourseParam();
      return;
    }

    if (demoBanner) demoBanner.hidden = true;
    try {
      const resp = await fetch(config.CURSOS_API_URL);
      const data = await resp.json();
      allCourses = Array.isArray(data.courses) ? data.courses : [];
      renderFullGrid();
      renderHomePreview();
      checkUrlCourseParam();
    } catch (err) {
      if (fullGrid) {
        fullGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
          <h3>Não foi possível carregar os cursos agora</h3>
          <p>Atualize a página em alguns segundos ou entre em contato pela página <a href="participe.html"><strong>Participe</strong></a>.</p>
        </div>`;
      }
    }
  }

  function checkUrlCourseParam() {
    if (!fullGrid) return;
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("curso");
    if (!courseId) return;
    const found = allCourses.find((c) => c.id === courseId);
    if (found) {
      const state = computeCourseState(found);
      if (state.code === "aberto" || state.code === "lista_espera") {
        openModal(found);
      }
    }
  }

  loadCourses();
})();
