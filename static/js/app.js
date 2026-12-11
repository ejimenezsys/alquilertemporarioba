(() => {
  const CURRENCIES = {
    USD: { symbol: "US$", rate: 1, decimals: 0 },
    ARS: { symbol: "ARS $", rate: 1050, decimals: 0 },
    BRL: { symbol: "R$", rate: 5.9, decimals: 0 },
    EUR: { symbol: "€", rate: 0.94, decimals: 0 },
    CLP: { symbol: "CLP $", rate: 980, decimals: 0 }
  };

  const I18N = {
    es: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navUnits: "Propiedades",
      navLocation: "Ubicación",
      navBook: "Reservar / Cotizar",
      navAltA: "Ver Opción B",
      navAltB: "Ver Opción A",
      navWa: "WhatsApp Directo",
      searchTitle: "¿Cuándo querés viajar?",
      searchIn: "Check-in",
      searchOut: "Check-out",
      searchGuests: "Huéspedes",
      searchBtn: "Buscar disponibilidad",
      heroEyebrow: "Avenida Córdoba 875 (y Suipacha) · Microcentro / San Nicolás",
      heroTitleA: "Marcelo Badaracco",
      heroLeadA: "Alquileres temporarios con encanto en el corazón de Buenos Aires. Reserva directa con 50% de seña y 50% al llegar.",
      heroTitleB: "Tus departamentos en el corazón de Buenos Aires, a tarifa directa real",
      heroLeadB: "6 unidades seleccionadas en Av. Córdoba 875 (a 4 cuadras del Obelisco y Teatro Colón). Ahorra hasta 30% frente a portales y coordina directo con Marcelo.",
      heroCtaPrimary: "Ver propiedades",
      heroCtaSecondary: "Cotizar estadía directa",
      val1Title: "Ahorro real vs Booking, Airbnb y Expedia",
      val1Body: "Los portales suman entre 5% y 30% de recargo sobre nuestras unidades. Reservando directo accedes a la tarifa base + US$50 limpieza única.",
      val2Title: "50% de seña para bloquear fechas",
      val2Body: "Confirmas tu estadía con la seña del 50% y abonas el 50% restante en efectivo al ingresar al departamento.",
      val3Title: "Av. Córdoba 875 · A pie de todo",
      val3Body: "A 3 cuadras de Galerías Pacífico, 4 del Obelisco y Teatro Colón, con Subtes B, C y D a 2 cuadras.",
      unitsTitle: "Nuestras 6 propiedades",
      unitsDesc: "Todas en Avenida Córdoba 875 · Sin comisiones intermediarias · Check-out 10:00 hs.",
      perNightWord: "/ noche",
      cleaningWord: "+ US$50 limpieza",
      specGuests: "huéspedes",
      specBaths: "baño(s)",
      btnDetails: "Ver fotos y calendario",
      btnQuote: "Consultar fechas",
      btnClose: "Cerrar",
      locKicker: "Ubicación estratégica",
      locTitle: "Avenida Córdoba 875: caminás a todo Buenos Aires",
      locBody: "Edificio tranquilo y seguro entre Microcentro y San Nicolás, rodeado de cafés, subtes, polo financiero y calle Florida.",
      lm1: "Galerías Pacífico & Florida",
      lm2: "Obelisco & Teatro Colón",
      lm3: "Buquebus & Puerto Madero",
      lm4: "Aeroparque (5 km)",
      hostCardTitle: "Hablemos directo con tu anfitrión",
      hostCardBody: "¿Consultas sobre horarios de llegada, estadías mensuales o disponibilidad combinada para grupos? Escríbenos por WhatsApp o chatea con Badi.",
      hostWaBtn: "Escribir por WhatsApp",
      bookKicker: "Reserva Directa",
      bookTitle: "Solicita confirmación o cotización",
      bookLead: "Déjanos tus fechas y te confirmamos disponibilidad real al instante en todos nuestros canales.",
      perk1: "Confirmación directa con Marcelo Badaracco",
      perk2: "Sincronización de fechas en tiempo real",
      perk3: "Descuentos especiales por estadías semanales/mensuales (1E)",
      lblName: "Nombre completo",
      hintName: "Ej.: Camila López",
      errName: "Ingresa tu nombre completo (mínimo 2 letras).",
      lblEmail: "Correo electrónico",
      hintEmail: "Formato: nombre@correo.com",
      errEmail: "Ingresa un correo electrónico válido.",
      lblPhone: "WhatsApp / Teléfono",
      hintPhone: "Incluye código de país (ej. +54 9 11 5555 1234)",
      errPhone: "Ingresa un número de WhatsApp o teléfono válido.",
      lblUnit: "Departamento de interés",
      hintUnit: "Elige una de nuestras 6 unidades o consulta recomendación",
      lblCheckIn: "Check-in",
      hintOptional: "Opcional si aún defines fecha",
      lblCheckOut: "Check-out",
      hintAfter: "Debe ser posterior al check-in",
      lblGuests: "Huéspedes",
      hintMaxGuests: "1 a 3 personas según unidad",
      lblMessage: "Mensaje o horario de llegada",
      hintMessage: "Consultas de horario, check-in anticipado, factura o estadía larga.",
      btnSubmit: "Enviar solicitud directa",
      sending: "Enviando consulta...",
      sentOk: "¡Solicitud registrada! Te respondemos por WhatsApp a la brevedad."
    },
    pt: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navUnits: "Propriedades",
      navLocation: "Localização",
      navBook: "Reservar direto",
      navAltA: "Ver Opção B",
      navAltB: "Ver Opção A",
      navWa: "WhatsApp Direto",
      searchTitle: "Quando você quer viajar?",
      searchIn: "Check-in",
      searchOut: "Check-out",
      searchGuests: "Hóspedes",
      searchBtn: "Buscar disponibilidade",
      heroEyebrow: "Avenida Córdoba 875 (com Suipacha) · Microcentro / San Nicolás",
      heroTitleA: "Marcelo Badaracco",
      heroLeadA: "Aluguéis temporários com charme no coração de Buenos Aires. Reserva direta com sinal de 50% e 50% na chegada.",
      heroTitleB: "Seus apartamentos no coração de Buenos Aires, com tarifa direta real",
      heroLeadB: "6 unidades selecionadas na Av. Córdoba 875 (a 4 quadras do Obelisco e Teatro Colón). Economize até 30% frente aos portais.",
      heroCtaPrimary: "Ver propriedades",
      heroCtaSecondary: "Cotar estadia direta",
      val1Title: "Economia real vs Booking, Airbnb e Expedia",
      val1Body: "Os portais adicionam 5% a 30% sobre nossas unidades. Reservando direto você garante a tarifa base + US$50 limpeza única.",
      val2Title: "50% de sinal para bloquear datas",
      val2Body: "Você confirma com 50% e paga os outros 50% em dinheiro na chegada ao apartamento.",
      val3Title: "Av. Córdoba 875 · Tudo a pé",
      val3Body: "A 3 quadras das Galerías Pacífico, 4 do Obelisco e Teatro Colón, e metrô a 2 quadras.",
      unitsTitle: "Nossas 6 propriedades",
      unitsDesc: "Todas na Avenida Córdoba 875 · Sem taxas intermediárias · Check-out 10h.",
      perNightWord: "/ noite",
      cleaningWord: "+ US$50 limpeza",
      specGuests: "hóspedes",
      specBaths: "banheiro(s)",
      btnDetails: "Ver fotos e calendário",
      btnQuote: "Consultar datas",
      btnClose: "Fechar",
      locKicker: "Localização estratégica",
      locTitle: "Avenida Córdoba 875: caminhe por Buenos Aires",
      locBody: "Prédio tranquilo e seguro entre Microcentro e San Nicolás, perto de cafés, metrôs e Rua Florida.",
      lm1: "Galerías Pacífico & Rua Florida",
      lm2: "Obelisco & Teatro Colón",
      lm3: "Buquebus & Puerto Madero",
      lm4: "Aeroparque (5 km)",
      hostCardTitle: "Fale direto com seu anfitrião",
      hostCardBody: "Dúvidas sobre horário de chegada ou grupos? Chame no WhatsApp ou fale agora com nosso assistente Badi.",
      hostWaBtn: "Chamar no WhatsApp",
      bookKicker: "Reserva Direta",
      bookTitle: "Solicite confirmação ou cotação",
      bookLead: "Informe suas datas e confirmamos disponibilidade real nos nossos canais.",
      perk1: "Atendimento direto com Marcelo Badaracco",
      perk2: "Sincronização em tempo real com portais",
      perk3: "Descontos semanais e mensais (Unidade 1E)",
      lblName: "Nome completo",
      hintName: "Ex.: Lucas Ferreira",
      errName: "Informe seu nome completo (mínimo 2 letras).",
      lblEmail: "E-mail",
      hintEmail: "Formato: nome@email.com",
      errEmail: "Informe um e-mail válido.",
      lblPhone: "WhatsApp / Telefone",
      hintPhone: "Inclua o código do país (ex. +55 11 99999 0000)",
      errPhone: "Informe um número de WhatsApp válido.",
      lblUnit: "Apartamento de interesse",
      hintUnit: "Escolha uma das 6 unidades ou peça recomendação",
      lblCheckIn: "Check-in",
      hintOptional: "Opcional se estiver definindo datas",
      lblCheckOut: "Check-out",
      hintAfter: "Deve ser após o check-in",
      lblGuests: "Hóspedes",
      hintMaxGuests: "1 a 3 pessoas por unidade",
      lblMessage: "Mensagem ou horário de chegada",
      hintMessage: "Dúvidas sobre chegada, estadia longa, etc.",
      btnSubmit: "Enviar solicitação direta",
      sending: "Enviando consulta...",
      sentOk: "Solicitação registrada! Responderemos no seu WhatsApp em instantes."
    },
    en: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navUnits: "Properties",
      navLocation: "Location",
      navBook: "Book Direct",
      navAltA: "View Option B",
      navAltB: "View Option A",
      navWa: "Direct WhatsApp",
      searchTitle: "When are you traveling?",
      searchIn: "Check-in",
      searchOut: "Check-out",
      searchGuests: "Guests",
      searchBtn: "Check availability",
      heroEyebrow: "Avenida Córdoba 875 (at Suipacha) · Microcentro / San Nicolás",
      heroTitleA: "Marcelo Badaracco",
      heroLeadA: "Charming short-term apartments in downtown Buenos Aires. Book direct with 50% deposit and 50% balance on arrival.",
      heroTitleB: "Downtown Buenos Aires apartments at transparent direct owner rates",
      heroLeadB: "6 curated units on Av. Córdoba 875 (4 blocks from Obelisco & Teatro Colón). Save up to 30% over booking portals.",
      heroCtaPrimary: "View properties",
      heroCtaSecondary: "Request direct quote",
      val1Title: "Real savings over Booking, Airbnb & Expedia",
      val1Body: "External portals add 5%–30% markups. Direct booking gives you base nightly rates plus one US$50 cleaning fee.",
      val2Title: "50% deposit locks all channels",
      val2Body: "Confirm with a 50% deposit and settle the remaining 50% in cash upon check-in.",
      val3Title: "Av. Córdoba 875 · Walk everywhere",
      val3Body: "3 blocks from Galerías Pacífico, 4 from the Obelisco & Teatro Colón, 2 blocks from subway lines B, C & D.",
      unitsTitle: "Our 6 properties",
      unitsDesc: "All located at Avenida Córdoba 875 · Zero OTA commissions · 10:00 AM check-out.",
      perNightWord: "/ night",
      cleaningWord: "+ US$50 cleaning",
      specGuests: "guests",
      specBaths: "bath(s)",
      btnDetails: "Photos & calendar",
      btnQuote: "Check dates",
      btnClose: "Close",
      locKicker: "Prime Downtown Address",
      locTitle: "Avenida Córdoba 875: walk across Buenos Aires",
      locBody: "Safe elevator building between Microcentro and San Nicolás surrounded by cafés, metro lines, and Florida Street.",
      lm1: "Galerías Pacífico & Florida",
      lm2: "Obelisco & Teatro Colón",
      lm3: "Buquebus & Puerto Madero",
      lm4: "Aeroparque Airport (5 km)",
      hostCardTitle: "Direct host assistance",
      hostCardBody: "Questions about arrival times or group stays? Message Marcelo on WhatsApp or chat with Badi AI below.",
      hostWaBtn: "Message on WhatsApp",
      bookKicker: "Direct Booking",
      bookTitle: "Request availability & final quote",
      bookLead: "Share your dates and we will confirm live availability across all booking calendars.",
      perk1: "Direct communication with host Marcelo Badaracco",
      perk2: "Calendar synced with Airbnb, Booking, Despegar & Expedia",
      perk3: "Weekly & monthly stay discounts on Loft 1E",
      lblName: "Full name",
      hintName: "Example: Ryan Emmett",
      errName: "Please enter your full name (at least 2 chars).",
      lblEmail: "Email address",
      hintEmail: "Format: you@example.com",
      errEmail: "Please enter a valid email address.",
      lblPhone: "WhatsApp / Phone",
      hintPhone: "Include country code (e.g. +1 203 555 0199)",
      errPhone: "Please enter a valid phone number.",
      lblUnit: "Preferred apartment",
      hintUnit: "Select any of our 6 units or request a match",
      lblCheckIn: "Check-in",
      hintOptional: "Optional if dates are flexible",
      lblCheckOut: "Check-out",
      hintAfter: "Must be after check-in",
      lblGuests: "Guests",
      hintMaxGuests: "1 to 3 guests depending on unit",
      lblMessage: "Message or arrival notes",
      hintMessage: "Arrival time, early check-in, or extended stay questions.",
      btnSubmit: "Send direct request",
      sending: "Sending request...",
      sentOk: "Request logged! We will reply on WhatsApp shortly."
    }
  };

  let currentLang = "es";
  let currentCurrency = "USD";
  let lastQuotesByCode = {};
  const apartments = window.__APARTMENTS__ || [];
  const opcionWeb = window.__OPCION_WEB__ || "opcionA";

  function fmtMoney(usdVal) {
    const cfg = CURRENCIES[currentCurrency] || CURRENCIES.USD;
    const conv = Math.round(Number(usdVal) * cfg.rate);
    return `${cfg.symbol} ${conv.toLocaleString("es-AR")}`;
  }

  function refreshPrices() {
    apartments.forEach((apt) => {
      const card = document.querySelector(`.unit-card[data-unit-id="${apt.id}"]`);
      if (!card) return;
      const priceEl = card.querySelector("[data-price-usd]");
      if (priceEl) priceEl.textContent = fmtMoney(apt.price_per_night);
      const cleanEl = card.querySelector("[data-cleaning-note]");
      if (cleanEl) {
        const prefix = currentLang === "pt" ? "+ limpeza" : (currentLang === "en" ? "+ cleaning" : "+ limpieza");
        cleanEl.textContent = `${prefix} ${fmtMoney(apt.cleaning_fee)}`;
      }
      const qBox = card.querySelector("[data-quote-box]");
      const res = lastQuotesByCode[apt.unit_code];
      if (qBox && res) {
        qBox.classList.add("is-visible");
        if (!res.quote.fits_capacity) {
          qBox.innerHTML = `<span style="color:var(--danger)">Máx. ${res.quote.max_guests} huéspedes</span>`;
        } else if (!res.quote.meets_min_nights) {
          qBox.innerHTML = `<span style="color:var(--danger)">Mínimo ${res.quote.min_nights} noches</span>`;
        } else if (!res.available) {
          qBox.innerHTML = `<span style="color:var(--danger)">No disponible en esas fechas</span>`;
        } else {
          const q = res.quote;
          qBox.innerHTML =
            `<div><strong>${q.nights} noches + limpieza:</strong> ${fmtMoney(q.total_usd)}</div>` +
            `<div>Seña 50%: <strong>${fmtMoney(q.sena_50_usd)}</strong> · Al llegar: <strong>${fmtMoney(q.saldo_llegada_50_usd)}</strong></div>` +
            (q.savings_vs_airbnb_usd > 0 ? `<div style="opacity:0.85">Ahorrás aprox. ${fmtMoney(q.savings_vs_airbnb_usd)} vs Airbnb</div>` : "");
        }
      }
    });
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = I18N[lang] || I18N.es;

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
    });
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    apartments.forEach((apt) => {
      const card = document.querySelector(`.unit-card[data-unit-id="${apt.id}"]`);
      const t = (apt.i18n || {})[lang];
      if (!card || !t) return;
      card.querySelectorAll("[data-unit-field]").forEach((node) => {
        const f = node.getAttribute("data-unit-field");
        if (t[f]) node.textContent = t[f];
      });
    });
    refreshPrices();
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang));
  });

  const currSelect = document.getElementById("currency-select");
  if (currSelect) {
    currSelect.addEventListener("change", () => {
      currentCurrency = currSelect.value || "USD";
      refreshPrices();
    });
  }

  // Availability / Quote Search Bar
  const searchForm = document.getElementById("search-form");
  const searchStatus = document.getElementById("search-status");
  if (searchForm) {
    searchForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ci = document.getElementById("search_in").value;
      const co = document.getElementById("search_out").value;
      const pax = Number(document.getElementById("search_guests").value || 2);
      if (!ci || !co || co <= ci) {
        if (searchStatus) searchStatus.textContent = "Elige check-in y check-out válidos para cotizar tus fechas.";
        return;
      }
      if (searchStatus) searchStatus.textContent = "Calculando tarifas y disponibilidad...";
      try {
        const r = await fetch(`/api/disponibilidad?check_in=${encodeURIComponent(ci)}&check_out=${encodeURIComponent(co)}&huespedes=${pax}`);
        const data = await r.json();
        if (!r.ok) throw new Error(data.detail || "Error al consultar");
        lastQuotesByCode = {};
        (data.results || []).forEach((item) => { lastQuotesByCode[item.unit_code] = item; });
        refreshPrices();

        // Sync form dates too
        const fIn = document.getElementById("check_in");
        const fOut = document.getElementById("check_out");
        const fPax = document.getElementById("huespedes");
        if (fIn) fIn.value = ci;
        if (fOut) fOut.value = co;
        if (fPax) fPax.value = String(pax);

        if (searchStatus) {
          searchStatus.textContent = data.mode === "alojando_live_api"
            ? `Disponibilidad en tiempo real verificada para ${pax} huésped(es) (${ci} → ${co}).`
            : `Cotización directa calculada para ${pax} huésped(es) (${ci} → ${co}). Confirma disponibilidad enviando tu consulta o por WhatsApp.`;
        }
        document.getElementById("propiedades")?.scrollIntoView({ behavior: "smooth" });
      } catch (err) {
        if (searchStatus) searchStatus.textContent = err.message || "Error consultando fechas";
      }
    });
  }

  // Accessible light-dismiss unit modal with 4-photo switcher + Safari fallback
  const dialog = document.getElementById("unit-dialog");
  const dialogClose = document.getElementById("dialog-close");
  const dialogCancel = document.getElementById("dialog-cancel-btn");
  const dialogBookBtn = document.getElementById("dialog-book-btn");
  let activeModalCode = "consulta";

  function openUnitModal(unitId) {
    const apt = apartments.find((a) => a.id === unitId);
    if (!apt || !dialog) return;
    const t = apt.i18n[currentLang] || apt.i18n.es;
    activeModalCode = apt.unit_code;

    document.getElementById("dialog-badge").textContent = t.badge;
    document.getElementById("dialog-title").textContent = `${t.name} · ${fmtMoney(apt.price_per_night)}`;
    const mainImg = document.getElementById("dialog-img");
    const gallery = apt.gallery || [apt.image];
    mainImg.src = gallery[0];
    mainImg.alt = t.name;

    const thumbs = document.getElementById("dialog-thumbs");
    if (thumbs) {
      thumbs.innerHTML = "";
      gallery.forEach((src, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "dialog-thumb" + (i === 0 ? " is-active" : "");
        b.setAttribute("aria-label", `${t.name} foto ${i + 1}`);
        const im = document.createElement("img");
        im.src = src;
        im.alt = `${t.name} ${i + 1}`;
        im.loading = "lazy";
        b.appendChild(im);
        b.addEventListener("click", () => {
          mainImg.src = src;
          thumbs.querySelectorAll(".dialog-thumb").forEach((x) => x.classList.remove("is-active"));
          b.classList.add("is-active");
        });
        thumbs.appendChild(b);
      });
    }

    document.getElementById("dialog-subtitle").textContent = t.subtitle;
    document.getElementById("dialog-details").textContent = t.details;

    const qPanel = document.getElementById("dialog-quote-panel");
    const qRes = lastQuotesByCode[apt.unit_code];
    if (qPanel) {
      if (qRes && qRes.quote.fits_capacity) {
        const q = qRes.quote;
        qPanel.innerHTML = `<strong>Cotización (${q.nights} noches):</strong> Total ${fmtMoney(q.total_usd)} (incluye limpieza ${fmtMoney(q.cleaning_fee_usd)}). <strong>Seña 50%:</strong> ${fmtMoney(q.sena_50_usd)} · <strong>Al llegar:</strong> ${fmtMoney(q.saldo_llegada_50_usd)}.`;
      } else {
        qPanel.innerHTML = `<strong>Tarifa base:</strong> ${fmtMoney(apt.price_per_night)} semana / ${fmtMoney(apt.weekend_price)} vie-sáb · <strong>Limpieza:</strong> ${fmtMoney(apt.cleaning_fee)} · <strong>Check-in:</strong> ${apt.check_in_time} / <strong>Check-out:</strong> ${apt.check_out_time}.`;
      }
    }

    const amList = document.getElementById("dialog-amenities");
    amList.innerHTML = "";
    (t.amenities || []).forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      amList.appendChild(li);
    });
    dialog.showModal();
  }

  document.querySelectorAll(".js-open-unit").forEach((btn) => {
    btn.addEventListener("click", () => openUnitModal(btn.dataset.unitId));
  });
  if (dialogClose) dialogClose.addEventListener("click", () => dialog.close());
  if (dialogCancel) dialogCancel.addEventListener("click", () => dialog.close());
  if (dialogBookBtn) {
    dialogBookBtn.addEventListener("click", () => {
      const sel = document.getElementById("unidad");
      if (sel && activeModalCode) sel.value = activeModalCode;
      dialog.close();
      document.getElementById("consulta")?.scrollIntoView({ behavior: "smooth" });
    });
  }
  if (dialog && !("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const inside = r.top <= event.clientY && event.clientY <= r.top + r.height && r.left <= event.clientX && event.clientX <= r.left + r.width;
      if (!inside) dialog.close();
    });
  }
  document.querySelectorAll(".js-select-unit").forEach((link) => {
    link.addEventListener("click", () => {
      const sel = document.getElementById("unidad");
      if (sel && link.dataset.unitCode) sel.value = link.dataset.unitCode;
    });
  });

  // Post-interaction accessible validation (:user-invalid + ARIA sync + fallback)
  const form = document.getElementById("inquiry-form");
  const statusEl = document.getElementById("form-status");
  const supportsUserInvalid = typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  function linkError(el, shown) {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  }

  function spokenText(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
    return copy.textContent.replace(/\s+/g, " ").trim();
  }

  function announceError(el) {
    const err = document.getElementById(el.dataset.error);
    if (!err) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(err); }, 500);
  }

  function syncAria(el, announce = false) {
    if (!el.matches?.("input, select, textarea")) return;
    const isInvalid = supportsUserInvalid ? el.matches(":user-invalid") : !el.validity.valid;
    if (isInvalid) {
      if (!supportsUserInvalid) {
        el.classList.add("user-invalid-fallback");
        el.classList.remove("user-valid-fallback");
      }
      if (announce && !announced.has(el)) { announceError(el); announced.add(el); }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      if (!supportsUserInvalid && dirtyState.get(el)?.hasBlurred) {
        el.classList.remove("user-invalid-fallback");
        el.classList.add("user-valid-fallback");
      }
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) { clearTimeout(announceTimer); announcer.textContent = ""; }
    }
  }

  if (form) {
    form.querySelectorAll("input, select, textarea").forEach((el) => el.setAttribute("aria-invalid", "false"));
    form.addEventListener("blur", (e) => {
      const el = e.target;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(el, st);
      if (supportsUserInvalid || st.hasInteracted) syncAria(el, true);
    }, true);
    form.addEventListener("input", (e) => {
      const el = e.target;
      const st = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      st.hasInteracted = true;
      dirtyState.set(el, st);
      if (supportsUserInvalid || st.hasBlurred) syncAria(el);
    });
    form.addEventListener("change", (e) => syncAria(e.target, true), true);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const dict = I18N[currentLang] || I18N.es;
      const controls = [...form.querySelectorAll("input, select, textarea")];
      let firstInvalid = null;
      controls.forEach((el) => {
        if (!el.checkValidity()) {
          dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
          el.classList.add("user-invalid-fallback");
          syncAria(el, false);
          if (!firstInvalid) firstInvalid = el;
        }
      });
      if (firstInvalid) { firstInvalid.focus(); announceError(firstInvalid); return; }

      const submitBtn = document.getElementById("submit-btn");
      submitBtn.disabled = true;
      statusEl.className = "form-status";
      statusEl.textContent = dict.sending;

      try {
        const res = await fetch("/api/consulta", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre: form.nombre.value.trim(),
            email: form.email.value.trim(),
            telefono: form.telefono.value.trim(),
            unidad: form.unidad.value,
            check_in: form.check_in.value,
            check_out: form.check_out.value,
            huespedes: Number(form.huespedes.value || 2),
            idioma: currentLang,
            opcion_web: opcionWeb,
            moneda: currentCurrency,
            mensaje: form.mensaje.value.trim()
          })
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.detail || "Error al enviar");
        statusEl.className = "form-status is-ok";
        statusEl.textContent = dict.sentOk;
        form.reset();
        controls.forEach((el) => {
          dirtyState.delete(el);
          el.classList.remove("user-invalid-fallback", "user-valid-fallback");
          el.setAttribute("aria-invalid", "false");
          linkError(el, false);
        });
      } catch (err) {
        statusEl.className = "form-status is-err";
        statusEl.textContent = err.message || "Error";
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  async function syncLiveBaseRates() {
    try {
      const r = await fetch("/api/tarifas-live");
      if (!r.ok) return;
      const data = await r.json();
      const prices = data && data.prices ? data.prices : null;
      if (!prices) return;
      let changed = false;
      apartments.forEach((apt) => {
        const live = Number(prices[apt.unit_code]);
        if (live > 0 && live !== Number(apt.price_per_night)) {
          apt.price_per_night = live;
          changed = true;
        }
      });
      if (changed) refreshPrices();
    } catch (_) {}
  }

  refreshPrices();
  syncLiveBaseRates();
})();
