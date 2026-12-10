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
  const modalPrivacyNote = document.getElementById("modal-privacy-note");
  const shiftsGroup = document.getElementById("enroll-shifts-group");

  let allCourses = [];
  let activeFilter = "todos";
  let selectedCourse = null;
  let urlParamHandled = false; // o ?curso= da URL abre o modal uma única vez
  let lastTrigger = null;      // elemento que abriu o modal (recebe o foco de volta ao fechar)

  function todayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  // Aceita tanto AAAA-MM-DD quanto DD/MM/AAAA e padroniza em ISO para comparações seguras
  function normalizeISO(val) {
    const s = String(val || "").trim();
    if (!s) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (br) {
      const dd = br[1].padStart(2, "0");
      const mm = br[2].padStart(2, "0");
      return `${br[3]}-${mm}-${dd}`;
    }
    return "";
  }

  function formatDateBR(val) {
    const iso = normalizeISO(val);
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function normalizeStatus(val) {
    return String(val || "automatico").trim().toLowerCase().replace(/\s+/g, " ");
  }

  // Calcula o estado real do curso combinando statusManual, datas e vagas
  function computeCourseState(course) {
    const manual = normalizeStatus(course.statusManual);
    const total = Math.max(0, Number(course.vagasTotais || 0));
    const taken = Math.max(0, Number(course.inscritos || 0));
    const remaining = Math.max(0, total - taken);
    const today = todayISO();
    const openISO = normalizeISO(course.dataAbertura);
    const closeISO = normalizeISO(course.dataEncerramento);

    if (manual === "tenho interesse" || manual === "interesse") {
      return { code: "interesse", label: "Em planejamento", remaining: 0, total: 0, taken: 0 };
    }

    if (manual === "fechado") {
      return { code: "encerrado", label: "Inscrições encerradas", remaining, total, taken };
    }

    if (manual === "automatico") {
      if (openISO && today < openISO) {
        return { code: "em_breve", label: `Abre em ${formatDateBR(openISO)}`, remaining, total, taken };
      }
      if (closeISO && today > closeISO) {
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

  // Foto opcional do curso: nome de arquivo em assets/img/ (ex.: "costura.jpeg") ou endereço https://
  function courseImageSrc(val) {
    const s = String(val || "").trim();
    if (/^https:\/\/\S+$/i.test(s)) return s;
    if (/^[\w.-]+\.(jpe?g|png|webp)$/i.test(s)) return `assets/img/${s}`;
    return "";
  }

  function renderCourseCard(course, isPreview) {
    const state = computeCourseState(course);
    const imgSrc = courseImageSrc(course.imagem);
    const mediaHTML = imgSrc
      ? `<div class="course-card__media"><img src="${escapeHTML(imgSrc)}" alt="" loading="lazy"></div>`
      : "";
    const pct = state.total > 0 ? Math.min(100, Math.round((state.taken / state.total) * 100)) : 0;

    let cardModifier = "";
    let badgeClass = "badge--open";
    let btnHTML = "";
    let spotsLabel = `${state.remaining} de ${state.total} vagas disponíveis`;
    let deadlineNote = "";
    let showBar = true;

    if (state.code === "interesse") {
      cardModifier = "course-card--interest";
      badgeClass = "badge--interest";
      spotsLabel = "Formação de turma";
      deadlineNote = "<span>Prazo: A definir</span>";
      showBar = false;
      btnHTML = isPreview
        ? `<a class="btn btn--interest" href="cursos?curso=${encodeURIComponent(course.id)}">Tenho interesse</a>`
        : `<button type="button" class="btn btn--interest" data-open-enroll="${escapeHTML(course.id)}">Tenho interesse</button>`;
    } else if (state.code === "aberto") {
      const closeBR = formatDateBR(course.dataEncerramento);
      deadlineNote = closeBR ? `<span>Até ${escapeHTML(closeBR)}</span>` : "<span>Prazo: A definir</span>";
      btnHTML = isPreview
        ? `<a class="btn btn--primary" href="cursos?curso=${encodeURIComponent(course.id)}">Ver detalhes e inscrever-se</a>`
        : `<button type="button" class="btn btn--primary" data-open-enroll="${escapeHTML(course.id)}">Inscrever-se agora</button>`;
    } else if (state.code === "lista_espera") {
      cardModifier = "course-card--waitlist";
      badgeClass = "badge--waitlist";
      spotsLabel = `Vagas preenchidas (${state.total}/${state.total}) — fila aberta`;
      btnHTML = isPreview
        ? `<a class="btn btn--amber" href="cursos?curso=${encodeURIComponent(course.id)}">Entrar na lista de espera</a>`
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

    const barHTML = showBar
      ? `<div class="spots-bar" aria-hidden="true">
           <div class="spots-bar__fill" style="width:${state.code === "encerrado" ? 100 : pct}%"></div>
         </div>`
      : "";

    return `
      <article class="course-card ${cardModifier}">
        ${mediaHTML}
        <div class="course-card__top">
          <span class="course-cat">${escapeHTML(course.categoria)}</span>
          <span class="badge ${badgeClass}">${escapeHTML(state.label)}</span>
        </div>
        <h3>${escapeHTML(course.titulo)}</h3>
        <p class="course-card__desc">${escapeHTML(course.resumo)}</p>
        <ul class="course-meta">
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            <span>${escapeHTML(course.diasHorarios || "A definir")}</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${escapeHTML(course.local || "Sede NACIPAZ")}</span>
          </li>
          <li>
            <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            <span>${escapeHTML(course.publico || "Aberto à comunidade")}</span>
          </li>
        </ul>
        <div class="spots-box">
          <div class="spots-row">
            <span>${escapeHTML(spotsLabel)}</span>
            ${deadlineNote}
          </div>
          ${barHTML}
          ${btnHTML}
        </div>
      </article>
    `;
  }

  function renderFullGrid() {
    if (!fullGrid) return;

    const priority = { aberto: 1, lista_espera: 2, em_breve: 3, encerrado: 4, interesse: 5 };
    let html = "";

    if (activeFilter === "todos") {
      const regular = allCourses
        .filter((c) => computeCourseState(c).code !== "interesse")
        .sort((a, b) => priority[computeCourseState(a).code] - priority[computeCourseState(b).code]);

      const interest = allCourses.filter((c) => computeCourseState(c).code === "interesse");

      if (!regular.length && !interest.length) {
        fullGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
          <h3>Nenhum curso disponível no momento</h3>
          <p>Novas turmas e oficinas são divulgadas aqui assim que abrimos as inscrições. Você também pode deixar seu interesse na página <a href="participe"><strong>Participe</strong></a>.</p>
        </div>`;
        return;
      }

      if (regular.length) {
        html += regular.map((c) => renderCourseCard(c, false)).join("");
      }

      if (interest.length) {
        html += `
          <div class="courses-section-divider ${regular.length ? "courses-section-divider--spaced" : ""}">
            <span class="eyebrow">Planejamento de próximas turmas</span>
            <h2>Cursos em estudo — Manifeste seu interesse</h2>
            <p>Estas opções estão em fase de levantamento de demanda e busca de parcerias. Registre seu interesse e seus turnos preferidos para nos ajudar a trazê-las para a comunidade.</p>
          </div>
        `;
        html += interest.map((c) => renderCourseCard(c, false)).join("");
      }
    } else {
      const filtered = allCourses.filter((c) => computeCourseState(c).code === activeFilter);

      if (!filtered.length) {
        fullGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
          <h3>Nenhum curso nesta categoria no momento</h3>
          <p>Novas turmas e oficinas são divulgadas aqui assim que abrimos as inscrições. Você também pode deixar seu interesse na página <a href="participe"><strong>Participe</strong></a>.</p>
        </div>`;
        return;
      }

      if (activeFilter === "interesse") {
        html += `
          <div class="courses-section-divider">
            <span class="eyebrow">Planejamento de próximas turmas</span>
            <h2>Cursos em estudo — Manifeste seu interesse</h2>
            <p>Estas opções estão em fase de levantamento de demanda e busca de parcerias. Registre seu interesse e seus turnos preferidos para nos ajudar a trazê-las para a comunidade.</p>
          </div>
        `;
      }

      html += filtered.map((c) => renderCourseCard(c, false)).join("");
    }

    fullGrid.innerHTML = html;
    fullGrid.querySelectorAll("[data-open-enroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const course = allCourses.find((c) => c.id === btn.getAttribute("data-open-enroll"));
        if (course) openModal(course);
      });
    });
  }

  function renderHomePreview() {
    if (!homePreviewGrid) return;
    if (!allCourses.length) {
      homePreviewGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <h3>Novas turmas em breve</h3>
        <p>Ainda não há cursos publicados. Veja a página <a href="cursos"><strong>Cursos e oficinas</strong></a> ou deixe seu interesse em <a href="participe"><strong>Participe</strong></a>.</p>
      </div>`;
      return;
    }
    const priority = { aberto: 1, lista_espera: 2, em_breve: 3, interesse: 4, encerrado: 5 };
    const topCourses = [...allCourses]
      .sort((a, b) => priority[computeCourseState(a).code] - priority[computeCourseState(b).code])
      .slice(0, 3);

    homePreviewGrid.innerHTML = topCourses.map((c) => renderCourseCard(c, true)).join("");
  }

  function openModal(course) {
    if (!modalBackdrop || !modalForm) return;
    const state = computeCourseState(course);
    const isInterest = state.code === "interesse";
    const isWaitlist = state.code === "lista_espera";
    const showShifts = isInterest || /a definir/i.test(course.diasHorarios || "");

    selectedCourse = { course, state };
    if (!modalBackdrop.classList.contains("is-open")) lastTrigger = document.activeElement;

    document.getElementById("modal-course-title").textContent = course.titulo;
    document.getElementById("modal-course-meta").textContent = `${course.diasHorarios || "Horário a definir"} • ${course.local || "Sede NACIPAZ"}`;

    const badgeEl = document.getElementById("modal-course-badge");
    if (isInterest) {
      badgeEl.textContent = "Manifestação de interesse";
      badgeEl.className = "badge badge--interest";
    } else if (isWaitlist) {
      badgeEl.textContent = "Inscrição em lista de espera";
      badgeEl.className = "badge badge--waitlist";
    } else {
      badgeEl.textContent = `Vaga disponível (${state.remaining} restantes)`;
      badgeEl.className = "badge badge--open";
    }

    modalForm.reset();
    if (shiftsGroup) shiftsGroup.hidden = !showShifts;

    if (modalPrivacyNote) {
      modalPrivacyNote.textContent = isInterest
        ? "Este curso está em fase de planejamento e formação de turma. Usaremos seus dados apenas para avisar com prioridade quando as datas forem confirmadas. Informe pelo menos WhatsApp ou e-mail."
        : "Usaremos seus dados apenas para confirmar sua vaga e informar sobre o início do curso. Informe pelo menos WhatsApp ou e-mail.";
    }

    modalStatus.textContent = "";
    modalFormWrap.hidden = false;
    modalSuccessWrap.hidden = true;
    modalSubmitBtn.disabled = false;

    modalSubmitBtn.className = "btn " + (isInterest ? "btn--interest" : isWaitlist ? "btn--amber" : "btn--primary");
    modalSubmitBtn.textContent = isInterest
      ? "Registrar meu interesse"
      : isWaitlist
      ? "Entrar na lista de espera"
      : "Confirmar inscrição";

    modalBackdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";
    setTimeout(() => document.getElementById("enroll-name")?.focus(), 120);
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";
    selectedCourse = null;
    if (lastTrigger && document.body.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (!modalBackdrop.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      // Mantém o Tab circulando dentro do modal enquanto ele está aberto
      if (e.key === "Tab") {
        const focusables = Array.from(
          modalBackdrop.querySelectorAll("button, a[href], input, select, textarea")
        ).filter((el) => !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.getAttribute("data-course-filter");
      filterButtons.forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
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
      const preferredShifts = Array.from(modalForm.querySelectorAll('input[name="enroll-shifts"]:checked'))
        .map((el) => el.value);

      if (!name) {
        modalStatus.textContent = "Informe seu nome completo.";
        return;
      }
      if (!whatsapp && !email) {
        modalStatus.textContent = "Informe pelo menos um contato: WhatsApp ou e-mail.";
        return;
      }

      const isInterest = selectedCourse.state.code === "interesse";

      const payload = {
        action: isInterest ? "interest" : "enroll",
        courseId: selectedCourse.course.id,
        courseTitle: selectedCourse.course.titulo,
        name,
        whatsapp,
        email,
        neighborhood,
        preferredShifts,
        notes,
        website: trap
      };

      modalSubmitBtn.disabled = true;
      modalSubmitBtn.textContent = isInterest ? "Registrando interesse..." : "Enviando inscrição...";

      try {
        if (!config.CURSOS_API_URL) {
          // Modo demonstração local (antes de conectar o Apps Script do Workspace)
          await new Promise((r) => setTimeout(r, 500));
          if (!isInterest) {
            selectedCourse.course.inscritos = Number(selectedCourse.course.inscritos || 0) + 1;
          }
          const demoStatus = isInterest
            ? "interesse"
            : selectedCourse.state.code === "lista_espera"
            ? "lista_espera"
            : "confirmada";
          showEnrollmentSuccess(demoStatus, true);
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
          showEnrollmentSuccess(data.status || (isInterest ? "interesse" : "confirmada"), false);
          if (typeof gtag === "function") {
            gtag("event", isInterest ? "course_interest" : "course_enrollment", {
              course_id: payload.courseId,
              course_title: payload.courseTitle,
              enrollment_status: data.status || ""
            });
          }
          await loadCourses();
        } else {
          modalStatus.textContent = (data && data.message) || "Não foi possível concluir o envio agora.";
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

  function showEnrollmentSuccess(status, isDemo) {
    modalFormWrap.hidden = true;
    modalSuccessWrap.hidden = false;

    const titleEl = document.getElementById("modal-success-title");
    const textEl = document.getElementById("modal-success-text");

    if (status === "interesse") {
      titleEl.textContent = "Interesse registrado!";
      textEl.textContent = "Obrigado por participar do nosso planejamento! Assim que confirmarmos a parceria e as datas desta turma, entraremos em contato com prioridade pelo WhatsApp ou e-mail informado.";
    } else if (status === "lista_espera") {
      titleEl.textContent = "Você está na lista de espera!";
      textEl.textContent = "Registramos seu interesse. Caso surja uma vaga ou nova turma, nossa equipe entrará em contato pelo WhatsApp ou e-mail informado.";
    } else {
      titleEl.textContent = "Inscrição recebida!";
      textEl.textContent = "Recebemos sua inscrição! A equipe da NACIPAZ entrará em contato pelo WhatsApp ou e-mail informado para confirmar os detalhes do início das aulas.";
    }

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
      const errorHTML = `<div class="empty-state" style="grid-column:1/-1;">
          <h3>Não foi possível carregar os cursos agora</h3>
          <p>Atualize a página em alguns segundos ou entre em contato pela página <a href="participe"><strong>Participe</strong></a>.</p>
        </div>`;
      if (fullGrid) fullGrid.innerHTML = errorHTML;
      if (homePreviewGrid) homePreviewGrid.innerHTML = errorHTML;
    }
  }

  function checkUrlCourseParam() {
    // Só na primeira carga: depois de uma inscrição a lista é recarregada e,
    // sem esta trava, o modal reabria por cima da mensagem de sucesso.
    if (!fullGrid || urlParamHandled) return;
    urlParamHandled = true;
    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("curso");
    if (!courseId) return;
    const found = allCourses.find((c) => c.id === courseId);
    if (found) {
      const state = computeCourseState(found);
      if (state.code === "aberto" || state.code === "lista_espera" || state.code === "interesse") {
        openModal(found);
      }
    }
    // Limpa o ?curso= da barra de endereço (atualizar a página não reabre o modal)
    if (window.history && history.replaceState) {
      history.replaceState(null, "", window.location.pathname + window.location.hash);
    }
  }

  loadCourses();
})();
