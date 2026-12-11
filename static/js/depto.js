(() => {
  const apt = window.__APT__;
  if (!apt) return;

  const CURRENCIES = {
    USD: { symbol: "US$", rate: 1 },
    ARS: { symbol: "ARS $", rate: 1050 },
    BRL: { symbol: "R$", rate: 5.9 },
    EUR: { symbol: "€", rate: 0.94 },
    CLP: { symbol: "CLP $", rate: 980 }
  };

  const I18N = {
    es: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navBackAll: "← Todas las propiedades",
      navGallery: "Fotos",
      navCalendar: "Calendario y consulta",
      navWa: "WhatsApp Directo",
      perNightWord: "/ noche",
      videoHeading: "Recorrido en video",
      descHeading: "Descripción completa",
      amenitiesHeading: `Comodidades y equipamiento (${(apt.amenities_full || []).length})`,
      rulesHeading: "Normas, horarios y ubicación",
      lblCheckIn: "Check-in",
      lblCheckOut: "Check-out",
      lblGuests: "Huéspedes",
      lblName: "Nombre completo",
      lblEmail: "Correo electrónico",
      lblPhone: "WhatsApp / Teléfono",
      lblMessage: "Mensaje o horario de llegada",
      btnSubmit: `Enviar consulta directa para ${apt.unit_code}`,
      sending: "Enviando consulta...",
      sentOk: "¡Consulta enviada! Te respondemos por WhatsApp a la brevedad.",
      tourPlay: "Recorrido",
      tourPause: "Pausar",
      fullscreenBtn: "Pantalla completa"
    },
    pt: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navBackAll: "← Todas as propriedades",
      navGallery: "Fotos",
      navCalendar: "Calendário e consulta",
      navWa: "WhatsApp Direto",
      perNightWord: "/ noite",
      videoHeading: "Tour em vídeo",
      descHeading: "Descrição completa",
      amenitiesHeading: `Comodidades (${(apt.amenities_full || []).length})`,
      rulesHeading: "Regras, horários e localização",
      lblCheckIn: "Check-in",
      lblCheckOut: "Check-out",
      lblGuests: "Hóspedes",
      lblName: "Nome completo",
      lblEmail: "E-mail",
      lblPhone: "WhatsApp / Telefone",
      lblMessage: "Mensagem ou horário de chegada",
      btnSubmit: `Enviar consulta direta para ${apt.unit_code}`,
      sending: "Enviando consulta...",
      sentOk: "Solicitação registrada! Responderemos no WhatsApp em breve.",
      tourPlay: "Tour",
      tourPause: "Pausar",
      fullscreenBtn: "Tela cheia"
    },
    en: {
      brandSub: "Av. Córdoba 875 · Microcentro",
      navBackAll: "← All properties",
      navGallery: "Photos",
      navCalendar: "Calendar & Inquiry",
      navWa: "Direct WhatsApp",
      perNightWord: "/ night",
      videoHeading: "Video tour",
      descHeading: "Full description",
      amenitiesHeading: `Amenities (${(apt.amenities_full || []).length})`,
      rulesHeading: "House rules & location",
      lblCheckIn: "Check-in",
      lblCheckOut: "Check-out",
      lblGuests: "Guests",
      lblName: "Full name",
      lblEmail: "Email",
      lblPhone: "WhatsApp / Phone",
      lblMessage: "Arrival notes or questions",
      btnSubmit: `Send direct inquiry for ${apt.unit_code}`,
      sending: "Sending inquiry...",
      sentOk: "Inquiry received! Marcelo will reply via WhatsApp shortly.",
      tourPlay: "Auto tour",
      tourPause: "Pause",
      fullscreenBtn: "Fullscreen"
    }
  };

  let currentLang = "es";
  let currentCurrency = "USD";
  let calDaysByDate = {};
  let monthDates = [];
  let monthOffset = 0;
  let selStart = "";
  let selEnd = "";
  let lastQuote = null;

  function fmtMoney(usdVal) {
    const cfg = CURRENCIES[currentCurrency] || CURRENCIES.USD;
    return `${cfg.symbol} ${Math.round(Number(usdVal) * cfg.rate).toLocaleString("es-AR")}`;
  }

  function refreshStaticMoney() {
    const bp = document.getElementById("depto-base-price");
    if (bp) bp.textContent = fmtMoney(apt.price_per_night);
    const cn = document.getElementById("depto-clean-note");
    if (cn) {
      const txt = currentLang === "pt" ? "limpeza" : currentLang === "en" ? "cleaning" : "limpieza";
      cn.textContent = `+ ${txt} ${fmtMoney(apt.cleaning_fee)}`;
    }
    renderCalendar();
    renderQuoteSummary();
  }

  function applyLanguage(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    const dict = I18N[lang] || I18N.es;
    document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    const t = (apt.i18n && apt.i18n[lang]) || apt.i18n.es;
    if (t) {
      document.getElementById("depto-badge").textContent = t.badge;
      document.getElementById("depto-title").textContent = t.name;
      document.getElementById("depto-subtitle").textContent = t.subtitle;
      document.getElementById("depto-details-i18n").textContent = t.details;
    }
    if (typeof syncTourButtonLabel === "function") syncTourButtonLabel();
    refreshStaticMoney();
  }

  document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => applyLanguage(b.dataset.lang)));
  document.getElementById("currency-select")?.addEventListener("change", (e) => {
    currentCurrency = e.target.value || "USD";
    refreshStaticMoney();
  });

  // Conditional Video Embed
  const videoContainer = document.getElementById("depto-video-container");
  if (videoContainer && videoContainer.dataset.videoUrl) {
    const rawUrl = videoContainer.dataset.videoUrl.trim();
    const ytMatch = rawUrl.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    const vmMatch = rawUrl.match(/vimeo\.com\/(\d+)/);
    if (ytMatch) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`;
      iframe.title = `${apt.unit_code} video`;
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      videoContainer.appendChild(iframe);
    } else if (vmMatch) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://player.vimeo.com/video/${vmMatch[1]}`;
      iframe.title = `${apt.unit_code} video`;
      iframe.allowFullscreen = true;
      iframe.loading = "lazy";
      videoContainer.appendChild(iframe);
    } else {
      const vid = document.createElement("video");
      vid.src = rawUrl;
      vid.controls = true;
      vid.preload = "metadata";
      videoContainer.appendChild(vid);
    }
  }

  // Escenario Cinemático + Tira Flotante + Visor Modo Cine (View Transitions + Zoom + Swipe)
  const gallery = apt.gallery || [apt.image];
  const totalPhotos = gallery.length;
  const cinemaShell = document.getElementById("cinema-shell");
  const cinemaTrack = document.getElementById("cinema-track");
  const cinemaDock = document.getElementById("cinema-dock");
  const cinemaCounter = document.getElementById("cinema-counter");
  const cinemaProgressFill = document.getElementById("cinema-progress-fill");
  const cinemaLiveStatus = document.getElementById("cinema-live-status");
  const tourBtn = document.getElementById("cinema-autoplay-btn");
  const tourIcon = document.getElementById("cinema-autoplay-icon");
  const tourLabel = document.getElementById("cinema-autoplay-label");
  const cinemaSlides = [...document.querySelectorAll(".cinema-slide")];
  const cinemaThumbs = [...document.querySelectorAll(".cinema-thumb")];

  const dialog = document.getElementById("gallery-dialog");
  const lbStage = document.getElementById("lightbox-stage");
  const lbFrame = document.getElementById("lightbox-frame");
  const lbImg = document.getElementById("lightbox-img");
  const lbCounter = document.getElementById("lightbox-counter");
  const lbZoomBtn = document.getElementById("lightbox-zoom");
  const lbFilmstrip = document.getElementById("lightbox-filmstrip");
  const lbThumbs = [...document.querySelectorAll(".cinema-film-thumb")];

  const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let activeSlideIdx = 0;
  let lastAnnouncedIdx = 0;
  let pendingSlideIdx = null;
  let pendingClearTimer = 0;
  let tourTimer = null;
  let isTouring = false;
  let scrollRaf = 0;
  let settleFallbackTimer = 0;
  let lbIdx = 0;
  let lbZoomed = false;
  let lastOpenerEl = null;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function centerThumbInStrip(stripEl, thumbEl, smoothScroll = true) {
    if (!stripEl || !thumbEl) return;
    const targetLeft = thumbEl.offsetLeft - (stripEl.clientWidth - thumbEl.offsetWidth) / 2;
    const maxScroll = Math.max(0, stripEl.scrollWidth - stripEl.clientWidth);
    const clamped = Math.max(0, Math.min(maxScroll, targetLeft));
    stripEl.scrollTo({
      left: clamped,
      behavior: smoothScroll && !prefersReducedMotion?.matches ? "smooth" : "auto"
    });
  }

  function syncCinemaUi(idx, { scrollDock = true, smoothDock = true } = {}) {
    activeSlideIdx = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    if (cinemaCounter) {
      cinemaCounter.textContent = `${pad2(activeSlideIdx + 1)} / ${pad2(totalPhotos)}`;
    }
    if (cinemaProgressFill) {
      cinemaProgressFill.style.width = `${(((activeSlideIdx + 1) / totalPhotos) * 100).toFixed(2)}%`;
    }
    cinemaSlides.forEach((s, i) => s.classList.toggle("is-active", i === activeSlideIdx));
    cinemaThumbs.forEach((b, i) => {
      if (i === activeSlideIdx) {
        b.setAttribute("aria-current", "true");
        if (scrollDock) centerThumbInStrip(cinemaDock, b, smoothDock);
      } else {
        b.removeAttribute("aria-current");
      }
    });
  }

  function announceSettledSlide(idx) {
    if (!cinemaLiveStatus || idx === lastAnnouncedIdx) return;
    lastAnnouncedIdx = idx;
    cinemaLiveStatus.textContent = `Foto ${idx + 1} de ${totalPhotos}`;
  }

  function goToSlide(idx, { smooth = true } = {}) {
    const targetIdx = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    const targetSlide = cinemaSlides[targetIdx];
    const targetLeft = targetSlide ? targetSlide.offsetLeft : 0;
    const useSmooth = smooth && !prefersReducedMotion?.matches;

    clearTimeout(pendingClearTimer);
    if (cinemaTrack && useSmooth && Math.abs(targetLeft - cinemaTrack.scrollLeft) > 2) {
      pendingSlideIdx = targetIdx;
      pendingClearTimer = setTimeout(() => {
        pendingSlideIdx = null;
      }, 750);
    } else {
      pendingSlideIdx = null;
    }

    // Use instant dock centering during smooth track transitions so dual smooth scrolls never race in Chromium
    syncCinemaUi(targetIdx, { scrollDock: true, smoothDock: !useSmooth });
    if (cinemaTrack && targetSlide) {
      cinemaTrack.scrollTo({
        left: targetLeft,
        behavior: useSmooth ? "smooth" : "auto"
      });
    }
  }

  function syncTourButtonLabel() {
    if (!tourLabel || !tourIcon || !tourBtn) return;
    const dict = I18N[currentLang] || I18N.es;
    if (isTouring) {
      tourIcon.textContent = "❚❚";
      tourLabel.textContent = dict.tourPause || "Pausar";
      tourBtn.setAttribute("aria-label", dict.tourPause || "Pausar");
      tourBtn.classList.add("is-running");
    } else {
      tourIcon.textContent = "▶";
      tourLabel.textContent = dict.tourPlay || "Recorrido";
      tourBtn.setAttribute("aria-label", dict.tourPlay || "Recorrido");
      tourBtn.classList.remove("is-running");
    }
  }

  function stopAutoTour() {
    if (tourTimer) {
      clearInterval(tourTimer);
      tourTimer = null;
    }
    isTouring = false;
    cinemaShell?.classList.remove("is-touring");
    syncTourButtonLabel();
  }

  function startAutoTour() {
    if (totalPhotos < 2) return;
    stopAutoTour();
    isTouring = true;
    cinemaShell?.classList.add("is-touring");
    syncTourButtonLabel();
    tourTimer = setInterval(() => {
      goToSlide(activeSlideIdx + 1, { smooth: true });
    }, 4500);
  }

  tourBtn?.addEventListener("click", () => {
    if (isTouring) stopAutoTour();
    else startAutoTour();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && isTouring) stopAutoTour();
  });

  document.getElementById("cinema-prev")?.addEventListener("click", () => {
    stopAutoTour();
    goToSlide(activeSlideIdx - 1);
  });
  document.getElementById("cinema-next")?.addEventListener("click", () => {
    stopAutoTour();
    goToSlide(activeSlideIdx + 1);
  });

  cinemaThumbs.forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAutoTour();
      goToSlide(Number(btn.dataset.idx || 0));
    });
  });

  function nearestSlideIndexFromTrack() {
    if (!cinemaTrack || !cinemaSlides.length) return activeSlideIdx;
    const scrollLeft = cinemaTrack.scrollLeft;
    let bestIdx = 0;
    let bestDist = Infinity;
    cinemaSlides.forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft - scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });
    return bestIdx;
  }

  if (cinemaTrack) {
    cinemaTrack.addEventListener("scroll", () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (pendingSlideIdx !== null) {
          const targetX = cinemaSlides[pendingSlideIdx]?.offsetLeft || 0;
          if (Math.abs(targetX - cinemaTrack.scrollLeft) <= 2) {
            pendingSlideIdx = null;
            clearTimeout(pendingClearTimer);
          } else {
            return;
          }
        }
        const nearest = nearestSlideIndexFromTrack();
        if (nearest !== activeSlideIdx) syncCinemaUi(nearest, { scrollDock: true });
      });
      if (!("onscrollend" in window)) {
        clearTimeout(settleFallbackTimer);
        settleFallbackTimer = setTimeout(() => {
          pendingSlideIdx = null;
          clearTimeout(pendingClearTimer);
          const settled = nearestSlideIndexFromTrack();
          syncCinemaUi(settled, { scrollDock: true });
          announceSettledSlide(settled);
        }, 160);
      }
    }, { passive: true });

    if ("onscrollend" in window) {
      cinemaTrack.addEventListener("scrollend", () => {
        pendingSlideIdx = null;
        clearTimeout(pendingClearTimer);
        const settled = nearestSlideIndexFromTrack();
        syncCinemaUi(settled, { scrollDock: true });
        announceSettledSlide(settled);
      });
    }

    cinemaTrack.addEventListener("pointerdown", () => {
      pendingSlideIdx = null;
      clearTimeout(pendingClearTimer);
      if (isTouring) stopAutoTour();
    }, { passive: true });

    cinemaTrack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stopAutoTour();
        goToSlide(activeSlideIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stopAutoTour();
        goToSlide(activeSlideIdx - 1);
      }
    });
  }

  function setLightboxZoom(zoomed, clientX, clientY) {
    lbZoomed = Boolean(zoomed);
    lbFrame?.classList.toggle("is-zoomed", lbZoomed);
    if (lbImg) {
      if (lbZoomed && typeof clientX === "number" && typeof clientY === "number" && lbFrame) {
        const r = lbFrame.getBoundingClientRect();
        const px = Math.max(10, Math.min(90, ((clientX - r.left) / r.width) * 100));
        const py = Math.max(10, Math.min(90, ((clientY - r.top) / r.height) * 100));
        lbImg.style.transformOrigin = `${px}% ${py}%`;
      } else {
        lbImg.style.transformOrigin = "center center";
      }
    }
    if (lbZoomBtn) lbZoomBtn.textContent = lbZoomed ? "2x · Restablecer" : "1x / 2x";
  }

  function updateLightboxContent(idx) {
    lbIdx = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    setLightboxZoom(false);
    if (lbImg) {
      lbImg.src = gallery[lbIdx];
      lbImg.alt = `${apt.i18n?.es?.name || apt.unit_code} — foto ${lbIdx + 1}`;
    }
    if (lbCounter) lbCounter.textContent = `${pad2(lbIdx + 1)} / ${pad2(totalPhotos)}`;
    lbThumbs.forEach((b, i) => {
      if (i === lbIdx) {
        b.setAttribute("aria-current", "true");
        centerThumbInStrip(lbFilmstrip, b);
      } else {
        b.removeAttribute("aria-current");
      }
    });
  }

  function clearViewTransitionNames() {
    cinemaShell?.classList.remove("is-view-transitioning");
    document.querySelectorAll(".cinema-slide img").forEach((img) => {
      img.style.viewTransitionName = "";
    });
    if (lbImg) lbImg.style.viewTransitionName = "";
  }

  function showLightbox(idx, triggerEl) {
    if (!dialog) return;
    stopAutoTour();
    lastOpenerEl = triggerEl || document.activeElement;
    const targetIdx = ((idx % totalPhotos) + totalPhotos) % totalPhotos;
    const activeSlideImg = cinemaSlides[activeSlideIdx]?.querySelector("img");
    const canTransition = typeof document.startViewTransition === "function" && !prefersReducedMotion?.matches && activeSlideImg && !dialog.open;

    if (!canTransition) {
      updateLightboxContent(targetIdx);
      if (!dialog.open) dialog.showModal();
      lbCounter?.focus();
      return;
    }

    cinemaShell?.classList.add("is-view-transitioning");
    activeSlideImg.style.viewTransitionName = "cinema-hero";
    const vt = document.startViewTransition(() => {
      activeSlideImg.style.viewTransitionName = "";
      updateLightboxContent(targetIdx);
      if (lbImg) lbImg.style.viewTransitionName = "cinema-hero";
      if (!dialog.open) dialog.showModal();
    });
    vt.finished.finally(() => {
      clearViewTransitionNames();
      lbCounter?.focus();
    });
  }

  function closeLightbox() {
    if (!dialog?.open) return;
    goToSlide(lbIdx, { smooth: false });
    const targetSlideImg = cinemaSlides[lbIdx]?.querySelector("img");
    const canTransition = typeof document.startViewTransition === "function" && !prefersReducedMotion?.matches && lbImg && targetSlideImg;

    if (!canTransition) {
      dialog.close();
      setLightboxZoom(false);
      lastOpenerEl?.focus?.();
      return;
    }

    cinemaShell?.classList.add("is-view-transitioning");
    lbImg.style.viewTransitionName = "cinema-hero";
    const vt = document.startViewTransition(() => {
      lbImg.style.viewTransitionName = "";
      dialog.close();
      setLightboxZoom(false);
      targetSlideImg.style.viewTransitionName = "cinema-hero";
    });
    vt.finished.finally(() => {
      clearViewTransitionNames();
      lastOpenerEl?.focus?.();
    });
  }

  document.querySelectorAll(".js-open-cinema").forEach((btn) => {
    btn.addEventListener("click", (e) => showLightbox(Number(btn.dataset.idx || 0), e.currentTarget));
  });
  document.getElementById("cinema-expand-btn")?.addEventListener("click", (e) => {
    const openIdx = pendingSlideIdx !== null ? pendingSlideIdx : activeSlideIdx;
    showLightbox(openIdx, e.currentTarget);
  });
  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  document.getElementById("lightbox-prev")?.addEventListener("click", () => updateLightboxContent(lbIdx - 1));
  document.getElementById("lightbox-next")?.addEventListener("click", () => updateLightboxContent(lbIdx + 1));
  lbZoomBtn?.addEventListener("click", () => setLightboxZoom(!lbZoomed));
  lbFrame?.addEventListener("click", (e) => setLightboxZoom(!lbZoomed, e.clientX, e.clientY));
  lbFrame?.addEventListener("mousemove", (e) => {
    if (!lbZoomed || !lbImg) return;
    const r = lbFrame.getBoundingClientRect();
    const px = Math.max(10, Math.min(90, ((e.clientX - r.left) / r.width) * 100));
    const py = Math.max(10, Math.min(90, ((e.clientY - r.top) / r.height) * 100));
    lbImg.style.transformOrigin = `${px}% ${py}%`;
  });
  lbThumbs.forEach((b) => {
    b.addEventListener("click", () => updateLightboxContent(Number(b.dataset.idx || 0)));
  });

  if (dialog) {
    dialog.addEventListener("cancel", () => {
      setLightboxZoom(false);
      goToSlide(lbIdx, { smooth: false });
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        updateLightboxContent(lbIdx - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        updateLightboxContent(lbIdx + 1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setLightboxZoom(true);
      } else if (e.key === "-") {
        e.preventDefault();
        setLightboxZoom(false);
      }
    });
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) closeLightbox();
      });
    }
  }

  if (lbStage) {
    let touchStartX = 0;
    let touchStartY = 0;
    lbStage.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    lbStage.addEventListener("touchend", (e) => {
      if (lbZoomed || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        updateLightboxContent(dx < 0 ? lbIdx + 1 : lbIdx - 1);
      }
    }, { passive: true });
  }

  syncCinemaUi(0, { scrollDock: false });

  // Live Visual Calendar from /api/calendario/{unit_id}
  const calGrid = document.getElementById("cal-grid");
  const calTitle = document.getElementById("cal-month-title");
  const calNote = document.getElementById("cal-status-note");
  const calQuoteBox = document.getElementById("cal-quote-summary");
  const inEl = document.getElementById("check_in");
  const outEl = document.getElementById("check_out");
  const paxEl = document.getElementById("huespedes");
  const waCta = document.getElementById("depto-wa-cta");

  function rangeHasBlocked(startIso, endIso) {
    const keys = Object.keys(calDaysByDate).sort();
    for (const k of keys) {
      if (k >= startIso && k < endIso && calDaysByDate[k] && !calDaysByDate[k].disponible) {
        return true;
      }
    }
    return false;
  }

  function updateWaHref() {
    if (!waCta) return;
    let msg = `Hola Marcelo, te consulto por el departamento ${apt.unit_code} en Av. Córdoba 875`;
    if (selStart && selEnd) {
      msg += ` del ${selStart} al ${selEnd} (${paxEl?.value || 2} huéspedes)`;
    }
    if (lastQuote && lastQuote.quote) {
      msg += ` — Cotización vista en la web: US$ ${lastQuote.quote.total_usd}.`;
    }
    waCta.href = `https://wa.me/5491158562403?text=${encodeURIComponent(msg)}`;
  }

  async function fetchLiveQuote() {
    if (!selStart || !selEnd || selEnd <= selStart) {
      lastQuote = null;
      renderQuoteSummary();
      updateWaHref();
      return;
    }
    calQuoteBox.hidden = false;
    calQuoteBox.textContent = "Consultando disponibilidad y tarifa exacta en Alojando...";
    try {
      const pax = Number(paxEl?.value || 2);
      const r = await fetch(`/api/disponibilidad?check_in=${encodeURIComponent(selStart)}&check_out=${encodeURIComponent(selEnd)}&huespedes=${pax}`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || "Error al cotizar");
      lastQuote = (data.results || []).find((x) => x.unit_code === apt.unit_code) || null;
      renderQuoteSummary();
      updateWaHref();
    } catch (e) {
      calQuoteBox.hidden = false;
      calQuoteBox.textContent = e.message || "Error consultando tarifa";
    }
  }

  function renderQuoteSummary() {
    if (!calQuoteBox) return;
    if (!lastQuote) {
      calQuoteBox.hidden = true;
      return;
    }
    calQuoteBox.hidden = false;
    const q = lastQuote.quote;
    if (!q.fits_capacity) {
      calQuoteBox.innerHTML = `<span style="color:var(--danger)">Capacidad máxima: ${q.max_guests} huésped(es).</span>`;
    } else if (!q.meets_min_nights) {
      calQuoteBox.innerHTML = `<span style="color:var(--danger)">Estadía mínima para esta unidad: ${q.min_nights} noche(s).</span>`;
    } else if (!lastQuote.available) {
      calQuoteBox.innerHTML = `<span style="color:var(--danger)">Hay fechas ocupadas en el rango seleccionado (${selStart} → ${selEnd}). Elige otras fechas disponibles.</span>`;
    } else {
      calQuoteBox.innerHTML =
        `<div><strong>${selStart} → ${selEnd}</strong> (${q.nights} noches)</div>` +
        `<div>Total estadía (incluye limpieza): <strong>${fmtMoney(q.total_usd)}</strong></div>` +
        `<div>Seña al confirmar (50%): <strong>${fmtMoney(q.sena_50_usd)}</strong> · Saldo al llegar (50%): <strong>${fmtMoney(q.saldo_llegada_50_usd)}</strong></div>` +
        (q.savings_vs_airbnb_usd > 0 ? `<div style="margin-top:4px;opacity:0.85">Ahorro directo estimado: ${fmtMoney(q.savings_vs_airbnb_usd)} vs Airbnb</div>` : "");
    }
  }

  function handleDayClick(iso) {
    const info = calDaysByDate[iso];
    if (!info || !info.disponible) return;
    if (!selStart || (selStart && selEnd) || iso <= selStart) {
      selStart = iso;
      selEnd = "";
      if (inEl) inEl.value = iso;
      if (outEl) outEl.value = "";
      calNote.textContent = `Check-in: ${iso}. Ahora elige tu fecha de check-out.`;
      lastQuote = null;
      renderCalendar();
      renderQuoteSummary();
      updateWaHref();
      return;
    }
    if (rangeHasBlocked(selStart, iso)) {
      calNote.textContent = "Ese rango incluye días ya ocupados. Elige un check-out sin noches bloqueadas en medio.";
      return;
    }
    selEnd = iso;
    if (outEl) outEl.value = iso;
    calNote.textContent = `Rango elegido: ${selStart} → ${selEnd}. Completa abajo para enviar tu consulta directa.`;
    renderCalendar();
    fetchLiveQuote();
  }

  function renderCalendar() {
    if (!calGrid || !monthDates.length) return;
    const baseMonth = monthDates[monthOffset];
    if (!baseMonth) return;
    const [yr, mo] = baseMonth.split("-").map(Number);
    const first = new Date(yr, mo - 1, 1);
    const label = first.toLocaleDateString(currentLang === "en" ? "en-US" : currentLang === "pt" ? "pt-BR" : "es-AR", {
      month: "long", year: "numeric"
    });
    if (calTitle) calTitle.textContent = label;
    document.getElementById("cal-prev").disabled = monthOffset <= 0;
    document.getElementById("cal-next").disabled = monthOffset >= monthDates.length - 1;

    calGrid.innerHTML = "";
    ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"].forEach((d) => {
      const h = document.createElement("div");
      h.className = "cal-dow";
      h.textContent = d;
      calGrid.appendChild(h);
    });

    const lead = (first.getDay() + 6) % 7;
    for (let i = 0; i < lead; i++) {
      const blank = document.createElement("div");
      blank.className = "cal-empty";
      calGrid.appendChild(blank);
    }

    const daysInMonth = new Date(yr, mo, 0).getDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${yr}-${String(mo).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const info = calDaysByDate[iso];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      const avail = info && info.disponible;
      if (!info || !avail) {
        btn.disabled = true;
        btn.setAttribute("aria-disabled", "true");
        btn.classList.add("is-blocked");
      } else {
        if (iso === selStart || iso === selEnd) btn.classList.add("is-selected");
        else if (selStart && selEnd && iso > selStart && iso < selEnd) btn.classList.add("is-in-range");
        btn.addEventListener("click", () => handleDayClick(iso));
      }
      const numEl = document.createElement("span");
      numEl.className = "cal-day-num";
      numEl.textContent = String(day);
      btn.appendChild(numEl);
      if (avail && info.precio) {
        const pEl = document.createElement("span");
        pEl.className = "cal-day-price";
        pEl.textContent = fmtMoney(info.precio);
        btn.appendChild(pEl);
      }
      calGrid.appendChild(btn);
    }
  }

  document.getElementById("cal-prev")?.addEventListener("click", () => {
    if (monthOffset > 0) { monthOffset -= 1; renderCalendar(); }
  });
  document.getElementById("cal-next")?.addEventListener("click", () => {
    if (monthOffset < monthDates.length - 1) { monthOffset += 1; renderCalendar(); }
  });

  inEl?.addEventListener("change", () => { selStart = inEl.value; renderCalendar(); fetchLiveQuote(); });
  outEl?.addEventListener("change", () => { selEnd = outEl.value; renderCalendar(); fetchLiveQuote(); });
  paxEl?.addEventListener("change", fetchLiveQuote);

  async function loadCalendar() {
    try {
      const r = await fetch(`/api/calendario/${encodeURIComponent(apt.id)}?days=120`);
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || "No se pudo cargar calendario");
      calDaysByDate = {};
      const mSet = new Set();
      (data.days || []).forEach((d) => {
        if (d.fecha) {
          calDaysByDate[d.fecha] = d;
          mSet.add(d.fecha.slice(0, 7));
        }
      });
      monthDates = Array.from(mSet).sort();
      const firstAvail = (data.days || []).find((d) => d.disponible && d.precio);
      if (firstAvail && firstAvail.precio !== apt.price_per_night) {
        apt.price_per_night = firstAvail.precio;
        const bp = document.getElementById("depto-base-price");
        if (bp) bp.textContent = fmtMoney(apt.price_per_night);
      }
      renderCalendar();
    } catch (_) {
      if (calTitle) calTitle.textContent = "Consulta tus fechas abajo";
    }
  }

  // Accessible validation (:user-invalid + ARIA sync + fallback)
  const form = document.getElementById("depto-inquiry-form");
  const statusEl = document.getElementById("depto-form-status");
  const supportsUserInvalid = typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();

  function linkError(el, shown) {
    const eid = el.dataset.error;
    if (!eid) return;
    const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter((x) => x && x !== eid);
    if (shown) ids.push(eid);
    el.setAttribute("aria-describedby", ids.join(" "));
  }

  function syncAria(el) {
    if (!el.matches?.("input, select, textarea")) return;
    const inv = supportsUserInvalid ? el.matches(":user-invalid") : !el.validity.valid;
    el.setAttribute("aria-invalid", inv ? "true" : "false");
    if (!supportsUserInvalid) el.classList.toggle("user-invalid-fallback", inv);
    linkError(el, inv);
  }

  if (form) {
    form.addEventListener("blur", (e) => {
      const st = dirtyState.get(e.target) || {};
      st.hasBlurred = true;
      dirtyState.set(e.target, st);
      syncAria(e.target);
    }, true);
    form.addEventListener("input", (e) => {
      if (supportsUserInvalid || dirtyState.get(e.target)?.hasBlurred) syncAria(e.target);
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const controls = [...form.querySelectorAll("input:not([type=hidden]), select, textarea")];
      let firstInvalid = null;
      controls.forEach((el) => {
        if (!el.checkValidity()) {
          el.classList.add("user-invalid-fallback");
          syncAria(el);
          if (!firstInvalid) firstInvalid = el;
        }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }

      const btn = document.getElementById("depto-submit-btn");
      btn.disabled = true;
      const dict = I18N[currentLang] || I18N.es;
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
            unidad: apt.unit_code,
            check_in: form.check_in.value,
            check_out: form.check_out.value,
            huespedes: Number(form.huespedes.value || 2),
            idioma: currentLang,
            opcion_web: window.__OPCION_WEB__ || `depto_${apt.id}`,
            moneda: currentCurrency,
            mensaje: form.mensaje.value.trim()
          })
        });
        const body = await res.json();
        if (!res.ok) throw new Error(body.detail || "Error al enviar");
        statusEl.className = "form-status is-ok";
        statusEl.textContent = dict.sentOk;
        form.reset();
      } catch (err) {
        statusEl.className = "form-status is-err";
        statusEl.textContent = err.message || "Error";
      } finally {
        btn.disabled = false;
      }
    });
  }

  loadCalendar();
  updateWaHref();
})();