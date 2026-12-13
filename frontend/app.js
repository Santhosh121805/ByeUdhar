(function () {
  "use strict";

  var API_BASE = "http://127.0.0.1:8000";
  var REPLAY_DELAY = 700;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var translations = {
    en: {
      mute: "Mute",
      unmute: "Unmute",
      heroEyebrow: "A loan that moves with your day",
      heroTitle: "Borrow in the morning, repay by evening.",
      heroLede: "A same-day loan for street vendors that repays itself from QR sales.",
      tryDemo: "Try the live demo",
      heroNote: "of each QR payment goes to repayment",
      heroArtCaption: "Every QR sale repays a little",
      journeyEyebrow: "Din ka safar",
      journeyTitle: "One loan. One day. A fresh start.",
      sunnyDay: "Sunny day",
      story1Title: "Tap in the morning",
      story1Text: "Rs 2,000 for stock, with the fee shown before you tap.",
      story2Title: "Sell as usual",
      story2Text: "40% of each QR payment repays it automatically.",
      story3Title: "Soundbox counts down",
      story3Text: "Rs 900 left, so every sale feels clear and in control.",
      story4Title: "Done by evening",
      story4Text: "Rs 0 remaining and a streak of +1.",
      demoEyebrow: "Live demo",
      demoTitle: "Try a whole vendor day.",
      demoIntro: "Choose a vendor, take a loan, and watch QR sales repay it in real time.",
      backendTitle: "The demo backend is not connected.",
      backendText: "Start the backend: py -3.11 -m uvicorn backend.main:app",
      loanKicker: "Morning",
      loanTitle: "Aaj ka paisa",
      vendorLabel: "Choose vendor",
      amountLabel: "How much for stock?",
      loanAmount: "Loan amount",
      flatFee: "Flat fee",
      totalRepay: "Total to repay",
      repaymentRule: "of each QR payment repays this",
      borrowButton: "Pay my wholesaler",
      dayKicker: "The day",
      dayTitle: "Sunrise to sunset",
      remainingLabel: "Baaki",
      borrowed: "Borrowed",
      repaid: "Repaid",
      remaining: "Remaining",
      timelineLabel: "Sunrise to Sunset",
      morning: "Morning",
      evening: "Evening",
      playDay: "Play day",
      soundboxKicker: "Soundbox",
      soundboxTitle: "A voice for every sale",
      captionPlaceholder: "Tap to unlock the Soundbox voice.",
      voiceChecking: "Checking installed voices…",
      paymentFeed: "QR payment feed",
      feedEmpty: "Payments appear here during the day.",
      weatherLabel: "Demo: simulate a sunny or rainy day",
      sunny: "Sunny",
      rain: "Rain",
      languageLabel: "Language",
      resetDemo: "Reset demo",
      captionsOnly: "Captions only on this device",
      startNextDay: "Start next day",
      trustEyebrow: "Clear from day one",
      trustTitle: "No surprises in the small print.",
      trust1Title: "Flat fee, shown upfront",
      trust1Text: "Know the exact repayment total before you borrow.",
      trust2Title: "A capped repayment share",
      trust2Text: "Only 40% of each QR payment goes toward the loan.",
      trust3Title: "A 7-day outer limit",
      trust3Text: "No new loan until the carried-over balance is cleared.",
      ready: "Ready",
      borrowing: "Sending to wholesaler…",
      simulating: "Playing the day…",
      resetStatus: "Demo reset.",
      selectVendor: "Choose a vendor",
      limit: "Limit",
      streak: "Streak",
      activeLoan: "Loan active — play the day to continue.",
      noLoan: "Take a loan to begin the day.",
      clearedKicker: "Day complete",
      clearedTitle: "Aaj ka udhaar khatam!",
      clearedText: "Your loan is cleared and your streak is growing.",
      tomorrowLimit: "Tomorrow's limit",
      carryKicker: "Carried over",
      carryTitle: "A little remains for tomorrow.",
      carryText: "Rs {amount} is left. Day {day} of a maximum of 7.",
      noNewLoan: "No new loan until cleared",
      overdueTitle: "The 7-day limit has been reached.",
      overdueText: "Rs {amount} remains on this loan.",
      qrFrom: "from QR",
      toLoan: "to loan",
      morningTime: "Morning",
      middayTime: "Midday",
      eveningTime: "Evening",
      goodDay: "Good day",
      slowDay: "Slow day",
      salesPercent: "Sales were {percent}% of a normal day."
    },
    hi: {
      mute: "म्यूट",
      unmute: "अनम्यूट",
      heroEyebrow: "आपके दिन के साथ चलता ऋण",
      heroTitle: "सुबह लो, शाम चुकता.",
      heroLede: "एक ही दिन का ऋण, जो QR बिक्री से अपने-आप चुकता होता है.",
      tryDemo: "लाइव डेमो देखें",
      heroNote: "हर QR भुगतान का 40% चुकाने में जाता है",
      heroArtCaption: "हर QR बिक्री से थोड़ा ऋण चुकता है",
      journeyEyebrow: "दिन का सफर",
      journeyTitle: "एक ऋण. एक दिन. नई शुरुआत.",
      sunnyDay: "धूप वाला दिन",
      story1Title: "सुबह टैप करें",
      story1Text: "स्टॉक के लिए ₹2,000, शुल्क पहले से साफ.",
      story2Title: "पहले की तरह बेचें",
      story2Text: "हर QR भुगतान का 40% अपने-आप चुकता होता है.",
      story3Title: "साउंडबॉक्स गिनती घटाता है",
      story3Text: "₹900 बाकी, हर बिक्री साफ और काबू में.",
      story4Title: "शाम तक पूरा",
      story4Text: "₹0 बाकी और +1 की स्टreak.",
      demoEyebrow: "लाइव डेमो",
      demoTitle: "एक पूरा विक्रेता दिन आज़माएँ.",
      demoIntro: "विक्रेता चुनें, ऋण लें और QR बिक्री से चुकता देखें.",
      backendTitle: "डेमो बैकएंड जुड़ा नहीं है.",
      backendText: "बैकएंड शुरू करें: py -3.11 -m uvicorn backend.main:app",
      loanKicker: "सुबह",
      loanTitle: "आज का पैसा",
      vendorLabel: "विक्रेता चुनें",
      amountLabel: "स्टॉक के लिए कितना?",
      loanAmount: "ऋण राशि",
      flatFee: "एकमुश्त शुल्क",
      totalRepay: "कुल चुकाना",
      repaymentRule: "हर QR भुगतान का हिस्सा इससे चुकता होता है",
      borrowButton: "थोक विक्रेता को भुगतान करें",
      dayKicker: "दिन",
      dayTitle: "सुबह से शाम",
      remainingLabel: "बाकी",
      borrowed: "उधार लिया",
      repaid: "चुकाया",
      remaining: "बाकी",
      timelineLabel: "सुबह से शाम",
      morning: "सुबह",
      evening: "शाम",
      playDay: "दिन चलाएँ",
      soundboxKicker: "साउंडबॉक्स",
      soundboxTitle: "हर बिक्री के लिए आवाज़",
      captionPlaceholder: "साउंडबॉक्स आवाज़ खोलने के लिए टैप करें.",
      voiceChecking: "उपलब्ध आवाज़ जाँची जा रही है…",
      paymentFeed: "QR भुगतान फ़ीड",
      feedEmpty: "दिन के दौरान भुगतान यहाँ दिखेंगे.",
      weatherLabel: "डेमो: धूप या बारिश वाला दिन चलाएँ",
      sunny: "धूप",
      rain: "बारिश",
      languageLabel: "भाषा",
      resetDemo: "डेमो रीसेट",
      captionsOnly: "इस डिवाइस पर केवल कैप्शन",
      startNextDay: "अगला दिन शुरू करें",
      trustEyebrow: "शुरू से साफ",
      trustTitle: "छोटी शर्तों में कोई आश्चर्य नहीं.",
      trust1Title: "एकमुश्त शुल्क, पहले से दिखता है",
      trust1Text: "ऋण लेने से पहले exact कुल राशि जानें.",
      trust2Title: "सीमित चुकाने का हिस्सा",
      trust2Text: "हर QR भुगतान का सिर्फ 40% ऋण में जाता है.",
      trust3Title: "अधिकतम 7 दिन",
      trust3Text: "बकाया साफ हुए बिना नया ऋण नहीं.",
      ready: "तैयार",
      borrowing: "थोक विक्रेता को भेज रहे हैं…",
      simulating: "दिन चल रहा है…",
      resetStatus: "डेमो रीसेट हुआ.",
      selectVendor: "विक्रेता चुनें",
      limit: "सीमा",
      streak: "लगातार",
      activeLoan: "ऋण सक्रिय है — दिन चलाकर आगे बढ़ें.",
      noLoan: "दिन शुरू करने के लिए ऋण लें.",
      clearedKicker: "दिन पूरा",
      clearedTitle: "आज का उधार खत्म!",
      clearedText: "ऋण पूरा हुआ और लगातार streak बढ़ी.",
      tomorrowLimit: "कल की सीमा",
      carryKicker: "अगले दिन तक",
      carryTitle: "कल के लिए थोड़ा बाकी है.",
      carryText: "₹{amount} बाकी है. अधिकतम 7 में दिन {day}.",
      noNewLoan: "साफ होने तक नया ऋण नहीं",
      overdueTitle: "7-दिन की सीमा पूरी हुई.",
      overdueText: "इस ऋण पर ₹{amount} बाकी है.",
      qrFrom: "QR से",
      toLoan: "ऋण में",
      morningTime: "सुबह",
      middayTime: "दोपहर",
      eveningTime: "शाम",
      goodDay: "अच्छा दिन",
      slowDay: "धीमा दिन",
      salesPercent: "बिक्री सामान्य दिन का {percent}% रही।"
    }
  };

  var state = {
    language: "en",
    muted: false,
    weather: "sunny",
    vendors: [],
    selectedVendorId: null,
    amount: 2000,
    offer: null,
    loan: null,
    repaymentShare: 0.4,
    dayQuality: null,
    timeline: [],
    timelineIndex: -1,
    playStartLoan: null,
    replayToken: 0,
    busy: false,
    backendAvailable: true,
    offerRequest: 0,
    loanRequest: 0,
    unlocked: false
  };

  var elements = {
    backendBanner: document.getElementById("backend-banner"),
    vendorSelect: document.getElementById("vendor-select"),
    vendorShop: document.getElementById("vendor-shop"),
    vendorLimit: document.getElementById("vendor-limit"),
    vendorStreak: document.getElementById("vendor-streak"),
    amountSlider: document.getElementById("amount-slider"),
    amountOutput: document.getElementById("amount-output"),
    amountChips: document.getElementById("amount-chips"),
    offerAmount: document.getElementById("offer-amount"),
    offerFee: document.getElementById("offer-fee"),
    offerTotal: document.getElementById("offer-total"),
    borrowButton: document.getElementById("borrow-button"),
    loanStatus: document.getElementById("loan-status"),
    playDayButton: document.getElementById("play-day-button"),
    timelineSlider: document.getElementById("timeline-slider"),
    remainingAmount: document.getElementById("remaining-amount"),
    repaymentProgress: document.getElementById("repayment-progress"),
    progressTrack: document.querySelector(".progress-track"),
    borrowedAmount: document.getElementById("borrowed-amount"),
    repaidAmount: document.getElementById("repaid-amount"),
    remainingMetric: document.getElementById("remaining-metric"),
    daySun: document.getElementById("day-sun"),
    daySkyTop: document.getElementById("day-sky-top"),
    daySkyBottom: document.getElementById("day-sky-bottom"),
    dayTime: document.getElementById("day-time"),
    dayWeather: document.getElementById("day-weather"),
    dayQualityBadge: document.getElementById("day-quality-badge"),
    qualityIcon: document.getElementById("quality-icon"),
    qualityTitle: document.getElementById("quality-title"),
    qualityDetail: document.getElementById("quality-detail"),
    voiceCaption: document.getElementById("voice-caption"),
    waveBars: document.getElementById("wave-bars"),
    voiceNote: document.getElementById("voice-note"),
    voiceFallback: document.getElementById("voice-fallback"),
    deviceAmount: document.getElementById("device-amount"),
    deviceStatus: document.getElementById("device-status"),
    feedList: document.getElementById("payment-feed-list"),
    feedCount: document.getElementById("feed-count"),
    resultStrip: document.getElementById("result-strip"),
    resultIcon: document.getElementById("result-icon"),
    resultKicker: document.getElementById("result-kicker"),
    resultTitle: document.getElementById("result-title"),
    resultText: document.getElementById("result-text"),
    resultStatLabel: document.getElementById("result-stat-label"),
    resultStatValue: document.getElementById("result-stat-value"),
    nextDayButton: document.getElementById("next-day-button"),
    resetButton: document.getElementById("reset-button"),
    resultResetButton: document.getElementById("result-reset-button"),
    storySkyTop: document.getElementById("story-sky-top"),
    storySkyBottom: document.getElementById("story-sky-bottom"),
    storySun: document.getElementById("story-sun"),
    storyTime: document.getElementById("story-time"),
    storyWeather: document.getElementById("story-weather")
  };

  function t(key) {
    return translations[state.language][key] || translations.en[key] || key;
  }

  function formatMoney(value) {
    var number = Number(value || 0);
    var hasPaise = Math.abs(number - Math.round(number)) > 0.001;
    return "Rs " + new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: hasPaise ? 2 : 0,
      maximumFractionDigits: 2
    }).format(number);
  }

  function delay(milliseconds) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, milliseconds);
    });
  }

  function selectedVendor() {
    return state.vendors.find(function (vendor) {
      return vendor.id === state.selectedVendorId;
    }) || null;
  }

  function activeLoan() {
    return state.loan &&
      state.loan.status !== "none" &&
      state.loan.status !== "cleared" &&
      state.loan.status !== "overdue"
      ? state.loan
      : null;
  }

  function setBusy(isBusy) {
    state.busy = isBusy;
    document.querySelectorAll("[data-requires-backend]").forEach(function (control) {
      if (control.id === "timeline-slider" && state.timeline.length === 0) {
        control.disabled = true;
      } else {
        control.disabled = isBusy || !state.backendAvailable;
      }
    });
    updateActionAvailability();
  }

  function updateActionAvailability() {
    var vendor = selectedVendor();
    var hasActiveLoan = Boolean(activeLoan());
    elements.borrowButton.disabled =
      state.busy || !state.backendAvailable || hasActiveLoan || !vendor;
    elements.playDayButton.disabled =
      state.busy || !state.backendAvailable || !hasActiveLoan || state.timeline.length > 0;
    elements.timelineSlider.disabled =
      state.busy || !state.backendAvailable || state.timeline.length === 0;
  }

  function setBackendAvailable(isAvailable) {
    state.backendAvailable = isAvailable;
    elements.backendBanner.hidden = isAvailable;
    document.querySelectorAll("[data-requires-backend]").forEach(function (control) {
      control.disabled = !isAvailable || state.busy;
    });
    updateActionAvailability();
  }

  async function requestJson(path, options) {
    var requestOptions = { ...options, cache: "no-store" };
    var method = requestOptions.method || "GET";
    var cacheBust = method === "GET"
      ? (path.includes("?") ? "&" : "?") + "_=" + Date.now()
      : "";
    var response = await fetch(API_BASE + path + cacheBust, requestOptions);
    var payload;
    try {
      payload = await response.json();
    } catch (error) {
      throw new Error("Backend returned an unreadable response.");
    }
    if (!response.ok) {
      var detail = payload.detail || response.statusText;
      throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
    }
    return payload;
  }

  function postJson(path, body) {
    var options = { method: "POST" };
    if (body) {
      options.headers = { "Content-Type": "application/json" };
      options.body = JSON.stringify(body);
    }
    return requestJson(path, options);
  }

  function showError(error) {
    elements.loanStatus.textContent = error.message || "Could not reach the backend.";
    if (/fetch|network|failed/i.test(error.message || "")) {
      setBackendAvailable(false);
    }
  }

  function renderVendorOptions() {
    elements.vendorSelect.innerHTML = "";
    state.vendors.forEach(function (vendor) {
      var option = document.createElement("option");
      option.value = vendor.id;
      option.textContent = vendor.name + " · " + vendor.shop_type + " · " + formatMoney(vendor.limit);
      elements.vendorSelect.appendChild(option);
    });
    elements.vendorSelect.value = state.selectedVendorId;
  }

  function renderVendorSummary() {
    var vendor = selectedVendor();
    if (!vendor) {
      return;
    }
    elements.vendorShop.textContent = vendor.shop_type;
    elements.vendorLimit.textContent = t("limit") + " " + formatMoney(vendor.limit);
    elements.vendorStreak.textContent = t("streak") + " " + vendor.streak;
    elements.amountSlider.max = vendor.limit;
    elements.amountSlider.min = Math.min(500, vendor.limit);
    if (state.amount > vendor.limit) {
      state.amount = vendor.limit;
    }
    elements.amountSlider.value = state.amount;
    elements.amountOutput.textContent = formatMoney(state.amount);
    renderAmountChips();
  }

  function renderAmountChips() {
    var vendor = selectedVendor();
    var limit = vendor ? vendor.limit : 0;
    elements.amountChips.querySelectorAll("button").forEach(function (button) {
      var amount = Number(button.dataset.amount);
      var available = amount <= limit;
      button.disabled = !available;
      button.setAttribute("aria-pressed", String(amount === state.amount));
      if (!available) {
        button.title = t("limit") + " " + formatMoney(limit);
      } else {
        button.removeAttribute("title");
      }
    });
  }

  async function loadOffer() {
    var vendor = selectedVendor();
    if (!vendor || !state.backendAvailable) {
      return;
    }
    var requestId = ++state.offerRequest;
    try {
      var offer = await requestJson(
        "/vendors/" + encodeURIComponent(vendor.id) + "/offer?amount=" + state.amount
      );
      if (requestId !== state.offerRequest) {
        return;
      }
      state.offer = offer;
      state.repaymentShare = Number(offer.repayment_share);
      renderRepaymentShare();
      elements.offerAmount.textContent = formatMoney(offer.amount);
      elements.offerFee.textContent = formatMoney(offer.fee);
      elements.offerTotal.textContent = formatMoney(offer.total_to_repay);
    } catch (error) {
      showError(error);
    }
  }

  async function loadVendorLoan() {
    var vendor = selectedVendor();
    if (!vendor) {
      return;
    }
    var requestId = ++state.loanRequest;
    try {
      var loan = await requestJson("/vendors/" + encodeURIComponent(vendor.id) + "/loan");
      if (requestId !== state.loanRequest) {
        return;
      }
      state.loan = loan;
      state.timeline = [];
      state.timelineIndex = -1;
      elements.timelineSlider.max = "0";
      elements.timelineSlider.value = "0";
      renderLoanState(state.loan);
      elements.loanStatus.textContent = activeLoan() ? t("activeLoan") : t("noLoan");
      updateActionAvailability();
    } catch (error) {
      showError(error);
    }
  }

  async function refreshVendors() {
    var vendors = await requestJson("/vendors");
    state.vendors = vendors;
    if (!state.selectedVendorId) {
      state.selectedVendorId = vendors[0].id;
    }
    renderVendorOptions();
    renderVendorSummary();
  }

  function renderLoanState(loan) {
    var borrowed = loan ? loan.borrowed : 0;
    var repaid = loan ? loan.repaid : 0;
    var remaining = loan ? loan.remaining : 0;
    var total = borrowed + (loan ? loan.fee : 0);
    var progress = total > 0 ? Math.min(100, Math.max(0, repaid / total * 100)) : 0;
    elements.remainingAmount.textContent = formatMoney(remaining);
    elements.remainingMetric.textContent = formatMoney(remaining);
    elements.borrowedAmount.textContent = formatMoney(borrowed);
    elements.repaidAmount.textContent = formatMoney(repaid);
    elements.repaymentProgress.style.width = progress + "%";
    elements.progressTrack.setAttribute("aria-valuenow", String(Math.round(progress)));
    elements.deviceAmount.textContent = formatMoney(remaining);
    elements.deviceStatus.textContent = loan && loan.status === "active"
      ? t("activeLoan")
      : loan && loan.status === "carried_over"
        ? t("carryKicker")
        : t("ready");
  }

  function buildTimeline(response, startLoan) {
    var cumulativeRepaid = Number(startLoan.repaid || 0);
    var borrowed = Number(startLoan.borrowed || 0);
    var fee = Number(startLoan.fee || 0);
    var remaining = Number(startLoan.remaining || 0);
    var clearedCaptionEn = "";
    var clearedCaptionHi = "";
    var hasCleared = false;

    return response.timeline.map(function (step) {
      if (step.event === "loan_cleared") {
        hasCleared = true;
        clearedCaptionEn = step.message_en || "";
        clearedCaptionHi = step.message_hi || "";
      }
      if (typeof step.repayment_applied === "number") {
        cumulativeRepaid += step.repayment_applied;
      }
      if (typeof step.remaining === "number") {
        remaining = step.remaining;
      }
      return {
        ...step,
        _borrowed: borrowed,
        _fee: fee,
        _repaid: cumulativeRepaid,
        _remaining: remaining,
        _dayNumber: step.event === "carried_over" ||
          step.event === "overdue" ||
          hasCleared
          ? response.loan.day_number
          : startLoan.day_number,
        _status: step.event === "loan_cleared" || hasCleared
          ? "cleared"
          : step.event === "carried_over"
            ? "carried_over"
            : step.event === "overdue"
              ? "overdue"
              : "active",
        _captionEn: step.message_en || clearedCaptionEn,
        _captionHi: step.message_hi || clearedCaptionHi
      };
    });
  }

  function setSunPosition(progress) {
    var clamped = Math.max(0, Math.min(1, progress));
    var x = 100 + 560 * clamped;
    var y = 255 - 166 * Math.sin(Math.PI * clamped);
    elements.daySun.setAttribute("transform", "translate(" + x + " " + y + ")");
    var timeKey = clamped < .34 ? "morningTime" : clamped < .68 ? "middayTime" : "eveningTime";
    elements.dayTime.textContent = t(timeKey);
  }

  function setBaseSky() {
    elements.daySkyTop.setAttribute("stop-color", "#DFF7FF");
    elements.daySkyBottom.setAttribute("stop-color", "#FFF8DE");
  }

  function setQualitySky(quality) {
    if (quality === "good") {
      elements.daySkyTop.setAttribute("stop-color", "#DFF7FF");
      elements.daySkyBottom.setAttribute("stop-color", "#FFF8DE");
      return;
    }
    elements.daySkyTop.setAttribute("stop-color", "#8AA6BD");
    elements.daySkyBottom.setAttribute("stop-color", "#D9E4EC");
  }

  function setWeather(weather) {
    state.weather = weather;
    var isRain = weather === "rain";
    elements.dayWeather.innerHTML =
      '<span aria-hidden="true">' + (isRain ? "☂" : "☀") + '</span> <span>' +
      (isRain ? t("rain") : t("sunny")) + "</span>";
    elements.dayWeather.style.color = isRain ? "#76531a" : "var(--navy)";
    document.querySelectorAll("[data-weather]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.weather === weather));
    });
  }

  function renderDayQuality() {
    var quality = state.dayQuality;
    if (!quality || state.timelineIndex !== state.timeline.length - 1) {
      elements.dayQualityBadge.hidden = true;
      elements.dayQualityBadge.removeAttribute("aria-label");
      setBaseSky();
      return;
    }
    var isGood = quality.day_quality === "good";
    var percent = Math.round(quality.sales_ratio * 100);
    var title = isGood ? t("goodDay") : t("slowDay");
    var detail = t("salesPercent").replace("{percent}", String(percent));
    elements.dayQualityBadge.hidden = false;
    elements.dayQualityBadge.classList.toggle("is-good", isGood);
    elements.dayQualityBadge.classList.toggle("is-slow", !isGood);
    elements.qualityIcon.textContent = isGood ? "☀" : "☁";
    elements.qualityTitle.textContent = title;
    elements.qualityDetail.textContent = detail;
    elements.dayQualityBadge.setAttribute("aria-label", title + ". " + detail);
    setQualitySky(quality.day_quality);
  }

  function renderFeed(throughIndex) {
    var payments = state.timeline.slice(0, throughIndex + 1).filter(function (step) {
      return typeof step.payment_amount === "number";
    });
    elements.feedCount.textContent = String(payments.length);
    if (payments.length === 0) {
      elements.feedList.innerHTML =
        '<p class="feed-empty">' + t("feedEmpty") + "</p>";
      return;
    }

    elements.feedList.innerHTML = payments.map(function (step) {
      return '<div class="feed-item">' +
        '<span class="feed-item-icon" aria-hidden="true">✓</span>' +
        '<span class="feed-item-copy"><strong>' + formatMoney(step.payment_amount) +
        ' ' + t("qrFrom") + '</strong><span>' + formatMoney(step.repayment_applied) +
        ' ' + t("toLoan") + '</span></span>' +
        '<span class="feed-item-amount">+' + formatMoney(step.repayment_applied) + '</span>' +
        '</div>';
    }).join("");
  }

  function renderResult(loan) {
    if (!loan || loan.status === "active") {
      elements.resultStrip.hidden = true;
      elements.resultStrip.classList.remove("is-cleared", "is-carry");
      return;
    }

    elements.resultStrip.hidden = false;
    var isCleared = loan.status === "cleared";
    elements.resultStrip.classList.toggle("is-cleared", isCleared);
    elements.resultStrip.classList.toggle("is-carry", !isCleared);
    elements.resultIcon.textContent = isCleared ? "✓" : "!";
    elements.resultKicker.textContent = isCleared ? t("clearedKicker") : t("carryKicker");
    elements.resultTitle.textContent = isCleared ? t("clearedTitle") : t("carryTitle");
    elements.resultText.textContent = isCleared
      ? t("clearedText")
      : loan.status === "overdue"
        ? t("overdueText").replace("{amount}", formatMoney(loan.remaining).replace("Rs ", ""))
        : t("carryText")
          .replace("{amount}", formatMoney(loan.remaining).replace("Rs ", ""))
          .replace("{day}", String(loan.day_number));
    elements.resultStatLabel.textContent = isCleared ? t("tomorrowLimit") : t("noNewLoan");
    elements.resultStatValue.textContent = isCleared
      ? formatMoney(selectedVendor() ? selectedVendor().limit : 0)
      : formatMoney(loan.remaining);
  }

  function applyTimelineIndex(index) {
    if (state.timeline.length === 0) {
      renderLoanState(state.playStartLoan || state.loan);
      setSunPosition(0);
      renderFeed(-1);
      renderResult(null);
      return;
    }
    var clamped = Math.max(-1, Math.min(state.timeline.length - 1, index));
    state.timelineIndex = clamped;
    elements.timelineSlider.value = String(clamped + 1);
    var snapshot = clamped >= 0
      ? state.timeline[clamped]
      : state.playStartLoan;
    var loan = {
      borrowed: snapshot._borrowed || snapshot.borrowed || 0,
      fee: snapshot._fee || snapshot.fee || 0,
      repaid: snapshot._repaid !== undefined ? snapshot._repaid : snapshot.repaid || 0,
      remaining: snapshot._remaining !== undefined ? snapshot._remaining : snapshot.remaining || 0,
      status: snapshot._status || snapshot.status || "active",
      day_number: snapshot._dayNumber ||
        snapshot.day_number ||
        (state.playStartLoan && state.playStartLoan.day_number) ||
        1
    };
    renderLoanState(loan);
    setSunPosition((clamped + 1) / state.timeline.length);
    renderFeed(clamped);
    renderDayQuality();

    if (clamped >= 0) {
      var step = state.timeline[clamped];
      elements.deviceStatus.textContent =
        step.event === "loan_cleared"
          ? t("clearedKicker")
          : loan.status === "cleared"
            ? t("clearedKicker")
          : step.event === "carried_over"
            ? t("carryKicker")
            : step.event === "overdue"
              ? t("overdueTitle")
              : t("qrFrom");
      elements.voiceCaption.textContent =
        state.language === "hi" ? step._captionHi : step._captionEn;
      if (loan.status === "cleared" ||
          step.event === "carried_over" ||
          step.event === "overdue") {
        renderResult(loan);
      } else {
        renderResult(null);
      }
    } else {
      renderResult(null);
    }
  }

  function stopReplay() {
    state.replayToken += 1;
  }

  async function replayTimeline() {
    if (state.timeline.length === 0 || state.busy) {
      return;
    }
    stopReplay();
    var token = state.replayToken;
    elements.playDayButton.disabled = true;
    elements.waveBars.classList.add("is-speaking");
    for (var index = 0; index < state.timeline.length; index += 1) {
      if (token !== state.replayToken) {
        break;
      }
      applyTimelineIndex(index);
      SoundboxVoice.speakEvent(state.timeline[index]);
      await delay(REPLAY_DELAY);
    }
    if (token === state.replayToken) {
      elements.waveBars.classList.remove("is-speaking");
      elements.playDayButton.disabled = false;
      updateActionAvailability();
    }
  }

  async function borrow() {
    var vendor = selectedVendor();
    if (!vendor || activeLoan()) {
      return;
    }
    setBusy(true);
    elements.loanStatus.textContent = t("borrowing");
    try {
      var response = await postJson("/vendors/" + encodeURIComponent(vendor.id) + "/borrow", {
        amount: state.amount
      });
      state.loan = response;
      state.timeline = [];
      state.timelineIndex = -1;
      state.playStartLoan = null;
      renderLoanState(response);
      elements.loanStatus.textContent = t("activeLoan");
      elements.timelineSlider.max = "0";
      elements.timelineSlider.value = "0";
      SoundboxVoice.speakEvent(response);
      elements.voiceCaption.textContent =
        state.language === "hi" ? response.message_hi : response.message_en;
      renderFeed(-1);
      renderResult(null);
      updateActionAvailability();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  async function playDay() {
    var vendor = selectedVendor();
    if (!vendor || !activeLoan()) {
      return;
    }
    setBusy(true);
    stopReplay();
    elements.loanStatus.textContent = t("simulating");
    try {
      state.playStartLoan = { ...state.loan };
      var response = await postJson(
        "/vendors/" + encodeURIComponent(vendor.id) + "/simulate-day",
        { weather: state.weather }
      );
      state.timeline = buildTimeline(response, state.playStartLoan);
      state.dayQuality = {
        day_quality: response.day_quality,
        sales_ratio: response.sales_ratio
      };
      state.loan = response.loan;
      elements.timelineSlider.max = String(state.timeline.length);
      elements.timelineSlider.value = "0";
      renderFeed(-1);
      renderLoanState(state.playStartLoan);
      setSunPosition(0);
      await refreshVendors();
      setBusy(false);
      await replayTimeline();
      elements.loanStatus.textContent =
        response.loan.status === "cleared" ? t("clearedTitle") : t("carryTitle");
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
      elements.waveBars.classList.remove("is-speaking");
    }
  }

  async function resetDemo() {
    stopReplay();
    state.loanRequest += 1;
    setBusy(true);
    try {
      var response = await postJson("/reset");
      SoundboxVoice.speakEvent(response);
      state.loan = null;
      state.timeline = [];
      state.timelineIndex = -1;
      state.dayQuality = null;
      state.playStartLoan = null;
      state.amount = 2000;
      elements.timelineSlider.max = "0";
      elements.timelineSlider.value = "0";
      elements.feedList.innerHTML =
        '<p class="feed-empty">' + t("feedEmpty") + "</p>";
      elements.feedCount.textContent = "0";
      elements.voiceCaption.textContent =
        state.language === "hi" ? response.message_hi : response.message_en;
      elements.loanStatus.textContent = t("resetStatus");
      renderResult(null);
      renderLoanState(null);
      setSunPosition(0);
      renderDayQuality();
      await refreshVendors();
      renderVendorSummary();
      await loadOffer();
      await loadVendorLoan();
    } catch (error) {
      showError(error);
    } finally {
      setBusy(false);
    }
  }

  function prepareNextDay() {
    stopReplay();
    var loan = state.loan;
    if (loan && loan.status === "cleared") {
      state.loan = null;
      renderLoanState(null);
      elements.loanStatus.textContent = t("noLoan");
    } else if (loan && loan.status === "carried_over") {
      state.playStartLoan = { ...loan };
      renderLoanState(loan);
      elements.loanStatus.textContent = t("activeLoan");
    }
    state.timeline = [];
    state.timelineIndex = -1;
    state.dayQuality = null;
    elements.timelineSlider.max = "0";
    elements.timelineSlider.value = "0";
    elements.feedList.innerHTML =
      '<p class="feed-empty">' + t("feedEmpty") + "</p>";
    elements.feedCount.textContent = "0";
    renderResult(null);
    setSunPosition(0);
    renderDayQuality();
    updateActionAvailability();
  }

  function setLanguage(language) {
    if (language !== "en" && language !== "hi") {
      return;
    }
    state.language = language;
    cancelQueuedVoice();
    document.documentElement.lang = language;
    document.body.dataset.lang = language;
    SoundboxVoice.setLanguage(language);
    document.querySelectorAll("[data-language]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.dataset.i18n;
      if (translations[language][key]) {
        node.textContent = translations[language][key];
      }
    });
    renderRepaymentShare();
    renderVendorSummary();
    renderAmountChips();
    setWeather(state.weather);
    renderDayQuality();
    updateVoiceAvailability();
    elements.loanStatus.textContent = activeLoan() ? t("activeLoan") : t("noLoan");
    renderFeed(state.timelineIndex);
    if (state.timeline.length > 0 && state.timelineIndex >= 0) {
      var step = state.timeline[state.timelineIndex];
      elements.voiceCaption.textContent =
        language === "hi" ? step._captionHi : step._captionEn;
    }
    if (state.loan) {
      renderLoanState(state.loan);
      renderResult(state.loan);
    }
    updateMuteButton();
  }

  function updateMuteButton() {
    var label = state.muted ? t("unmute") : t("mute");
    document.querySelectorAll("#header-mute, #demo-mute").forEach(function (button) {
      button.setAttribute("aria-label", label);
      button.classList.toggle("is-muted", state.muted);
      var text = button.querySelector("[data-i18n]");
      if (text) {
        text.textContent = label;
      }
    });
  }

  function renderRepaymentShare() {
    var percent = Math.round(state.repaymentShare * 100);
    document.querySelectorAll("[data-share]").forEach(function (element) {
      element.textContent = percent + "%";
    });
    var storyCounter = document.querySelector('[data-count="40"]');
    if (storyCounter) {
      storyCounter.dataset.count = String(percent);
      storyCounter.textContent = String(percent);
    }
    document.querySelectorAll("[data-i18n='story2Text']").forEach(function (element) {
      element.textContent = state.language === "hi"
        ? "हर QR भुगतान का " + percent + "% अपने-आप चुकता होता है."
        : percent + "% of each QR payment repays it automatically.";
    });
    document.querySelectorAll("[data-i18n='trust2Text']").forEach(function (element) {
      element.textContent = state.language === "hi"
        ? "हर QR भुगतान का सिर्फ " + percent + "% ऋण में जाता है."
        : "Only " + percent + "% of each QR payment goes toward the loan.";
    });
  }

  function toggleMute() {
    if (state.muted) {
      SoundboxVoice.unmute();
      state.muted = false;
    } else {
      SoundboxVoice.mute();
      state.muted = true;
    }
    if (state.timeline.length > 0 && state.timelineIndex >= 0) {
      var currentStep = state.timeline[state.timelineIndex];
      elements.voiceCaption.textContent =
        state.language === "hi" ? currentStep._captionHi : currentStep._captionEn;
    }
    updateMuteButton();
  }

  function unlockVoice() {
    if (state.unlocked) {
      return;
    }
    state.unlocked = true;
    SoundboxVoice.unlock();
  }

  function cancelQueuedVoice() {
    SoundboxVoice.mute();
    if (!state.muted) {
      SoundboxVoice.unmute();
    }
  }

  function updateVoiceAvailability() {
    var hasEnglish = SoundboxVoice.hasVoiceFor("en");
    var hasHindi = SoundboxVoice.hasVoiceFor("hi");
    var hasCurrent = state.language === "hi" ? hasHindi : hasEnglish;
    elements.voiceNote.textContent = hasCurrent
      ? (state.language === "hi" ? "हिन्दी आवाज़ उपलब्ध है" : "English voice available")
      : t("captionsOnly");
    elements.voiceFallback.textContent = hasCurrent ? "" : t("captionsOnly");
  }

  function initializeRevealAnimations() {
    var revealElements = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach(function (element) {
        element.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealElements.forEach(function (element) {
      observer.observe(element);
    });
  }

  function initializeCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (counter) {
        counter.textContent = counter.dataset.count;
      });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        var counter = entry.target;
        var target = Number(counter.dataset.count);
        var startedAt = performance.now();
        var duration = 800;
        function tick(now) {
          var progress = Math.min(1, (now - startedAt) / duration);
          var eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = Math.round(target * eased).toLocaleString("en-IN");
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }
        requestAnimationFrame(tick);
        observer.unobserve(counter);
      });
    }, { threshold: .6 });
    counters.forEach(function (counter) {
      observer.observe(counter);
    });
  }

  function initializeStoryScroll() {
    var steps = Array.from(document.querySelectorAll("[data-story-step]"));
    if (!("IntersectionObserver" in window)) {
      steps.forEach(function (step) {
        step.classList.add("is-active");
      });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        var index = Number(entry.target.dataset.storyStep);
        steps.forEach(function (step, stepIndex) {
          step.classList.toggle("is-active", stepIndex <= index);
        });
        var progress = index / (steps.length - 1);
        var x = 85 + 590 * progress;
        var y = 326 - 180 * Math.sin(Math.PI * progress);
        elements.storySun.setAttribute("transform", "translate(" + x + " " + y + ")");
        elements.storyTime.textContent =
          index === 0 ? "6:00 AM" : index === 1 ? "10:30 AM" : index === 2 ? "2:30 PM" : "6:30 PM";
        elements.storySkyTop.setAttribute("stop-color", index === 3 ? "#F2D6A3" : "#DFF7FF");
        elements.storySkyBottom.setAttribute("stop-color", index === 3 ? "#FFF3CD" : "#FFF8DE");
      });
    }, { threshold: .55 });
    steps.forEach(function (step) {
      observer.observe(step);
    });
  }

  function bindEvents() {
    document.addEventListener("click", unlockVoice, { once: true });

    document.querySelectorAll("[data-language]").forEach(function (button) {
      button.addEventListener("click", function () {
        setLanguage(button.dataset.language);
      });
    });

    document.querySelectorAll("[data-weather]").forEach(function (button) {
      button.addEventListener("click", function () {
        setWeather(button.dataset.weather);
      });
    });

    document.querySelectorAll("#header-mute, #demo-mute").forEach(function (button) {
      button.addEventListener("click", toggleMute);
    });

    elements.vendorSelect.addEventListener("change", async function () {
      state.selectedVendorId = elements.vendorSelect.value;
      state.amount = Math.min(1000, selectedVendor().limit);
      state.loan = null;
      state.timeline = [];
      state.dayQuality = null;
      renderVendorSummary();
      renderLoanState(null);
      elements.timelineSlider.max = "0";
      renderResult(null);
      await loadOffer();
      await loadVendorLoan();
    });

    elements.amountSlider.addEventListener("input", function () {
      state.amount = Number(elements.amountSlider.value);
      elements.amountOutput.textContent = formatMoney(state.amount);
      renderAmountChips();
      window.clearTimeout(elements.amountSlider.offerTimer);
      elements.amountSlider.offerTimer = window.setTimeout(loadOffer, 160);
    });

    elements.amountChips.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-amount]");
      if (!button || button.disabled) {
        return;
      }
      state.amount = Number(button.dataset.amount);
      elements.amountSlider.value = state.amount;
      elements.amountOutput.textContent = formatMoney(state.amount);
      renderAmountChips();
      loadOffer();
    });

    elements.borrowButton.addEventListener("click", borrow);
    elements.playDayButton.addEventListener("click", playDay);
    elements.resetButton.addEventListener("click", resetDemo);
    elements.resultResetButton.addEventListener("click", resetDemo);
    elements.nextDayButton.addEventListener("click", prepareNextDay);

    elements.timelineSlider.addEventListener("input", function () {
      stopReplay();
      cancelQueuedVoice();
      applyTimelineIndex(Number(elements.timelineSlider.value) - 1);
    });

    window.addEventListener("speechsynthesisvoiceschanged", updateVoiceAvailability);
  }

  async function initialize() {
    SoundboxVoice.onCaption(function (text) {
      var currentStep = state.timeline.length > 0 && state.timelineIndex >= 0
        ? state.timeline[state.timelineIndex]
        : null;
      elements.voiceCaption.textContent =
        state.muted && currentStep
          ? (state.language === "hi" ? currentStep._captionHi : currentStep._captionEn)
          : text;
      elements.waveBars.classList.add("is-speaking");
      window.clearTimeout(elements.voiceCaption.waveTimer);
      elements.voiceCaption.waveTimer = window.setTimeout(function () {
        elements.waveBars.classList.remove("is-speaking");
      }, 900);
    });
    SoundboxVoice.init().then(updateVoiceAvailability);

    initializeRevealAnimations();
    initializeCounters();
    initializeStoryScroll();
    bindEvents();
    setWeather("sunny");
    setBaseSky();
    setSunPosition(0);
    renderLoanState(null);
    setLanguage("en");

    try {
      await refreshVendors();
      await loadOffer();
      await loadVendorLoan();
      setBackendAvailable(true);
    } catch (error) {
      showError(error);
      setBackendAvailable(false);
    }
  }

  initialize();
})();
