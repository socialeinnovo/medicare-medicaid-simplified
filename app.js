/* Medicare and Medicaid, Simplified: demo logic.
   No network calls and no AI model. The flow is four steps:
     1. What do you currently have?   (Medicare, Medicaid, or both)
     2. Select your plans             (sample plans that fit step 1)
     3. What do you need care for?    (tap a body picture, or type it)
     4. Your answer                   (looked up in data/plans.js)
   Every answer points at a paragraph in that plan's sample document. */
(function () {
  "use strict";

  var TOPICS = window.TOPICS;
  /* With real CMS data loaded (data/real/*.js), the Medicare plans are the
     real ones for that county and the made-up Medicaid plan stays as a
     sample until Florida Medicaid plans are loaded. Without it, the page is
     the original demo. */
  var REAL = window.REAL || null;
  var PLANS = REAL
    ? REAL.plans.concat(window.PLANS.filter(function (p) { return p.id === "medicaid"; }).map(function (p) {
        var c = JSON.parse(JSON.stringify(p)); c.sample = true; return c;
      }))
    : window.PLANS;
  var CHANGES = REAL ? REAL.changes : [];
  var AREAS = window.AREAS;
  var NEEDS = window.NEEDS;

  var UI = {
    en: {
      brand: "Medicare and Medicaid, Simplified",
      notice: "Demo with made-up plans. Nothing here is a real plan, price or phone number.",
      headline: "Know what your plan covers, and see the page that says so.",
      lede: "Tell us what you have, pick your plans, and say what you need care for. The answer comes from your own plan documents, so it is the same answer every time.",
      step1: "What you have",
      step2: "Your plans",
      step3: "What you need",
      step4: "Your answer",
      needTitle: "What do you need care for?",
      needHelp: "Tap the picture, type it, or pick a button. Any one of the three works.",
      bodyTitle: "Tap the part of the body",
      bodyHelp: "You can pick more than one.",
      bodyList: "Or check it on this list",
      front: "Front",
      backSide: "Back",
      male: "Male",
      female: "Female",
      bodySwitch: "Show a male or female body",
      typeTitle: "Or type what you are looking for",
      typeLabel: "What do you need?",
      typePlaceholder: "Example: cataract surgery",
      quickTitle: "Or pick one of these",
      needNext: "Next",
      needError: "Tap a part of the body, type what you need, or pick one of the buttons.",
      servicesTitle: "What do you need?",
      servicesHelp: "Pick one to see what your plans cover.",
      servicesNote: "This demo has its own list for eyes, ears, and mouth and teeth. Other parts of the body show general care for now.",
      another: "Pick another need",
      haveTitle: "What do you currently have?",
      haveHelp: "Check every one you have. Many people have both.",
      medicare: "Medicare",
      medicareDesc: "A red, white and blue card from the federal government. Most people get it at 65.",
      medicaid: "Medicaid",
      medicaidDesc: "A card from your state, or from a health plan your state works with.",
      notSure: "I am not sure what I have",
      notSureBody: "Look in your wallet or with your medical papers. A red, white and blue card that says Medicare Health Insurance means you have Medicare. A card from your state, or from a health plan that mentions your state's program, means you have Medicaid. If you have a card from an insurance company, it may be a Medicare plan, a Medicaid plan, or one plan for both. The full version will read a photo of your cards and tell you.",
      haveNext: "Next: select your plans",
      haveError: "Check Medicare, Medicaid, or both to continue.",
      plansTitle: "Select your plans",
      plansHelp1: "Check the plan named on your card.",
      plansHelpMany: "Check every plan named on your cards. Some people have one plan for both Medicare and Medicaid. Others have one plan for each.",
      plansNote: "This demo has three sample plans. The full version will find your real plan from a photo of your card.",
      plansFor: { medicare: "Sample plans for people with Medicare", medicaid: "Sample plans for people with Medicaid", both: "Sample plans for people with Medicare and Medicaid" },
      back: "Back",
      plansNext: "Next: what you need",
      viewBenefits: "View all my benefits",
      noticeReal: "Plan details for {county} County, {state}, {year}, from Medicare's public plan data (CMS). Always confirm with your plan.",
      plansForReal: { medicare: "Medicare plans in {county} County, {year}", medicaid: "Medicaid plans", both: "Plans for people with Medicare, Medicaid, or both, in {county} County, {year}" },
      plansNoteReal: "{n} plans sold in {county} County. Plan names and numbers come from CMS. Florida Medicaid plans are a sample for now.",
      planSearch: "Find your plan: type the company or plan name on your card",
      planSearchNone: "No plan matches. Try just the company name, such as Humana or Devoted.",
      planShown: "Showing {n} of {total}",
      planSample: "(sample)",
      planNew: "New in {year}",
      cmsSource: "{doc}, {section}",
      cmsCap: "The plan data this answer comes from",
      cmsField: "Field",
      cmsValue: "Value",
      cmsOpen: "Download the CMS file",
      cmsRange: "When there is a minimum and a maximum, such as $0–$50, the cost depends on the exact service or place. Your plan's Evidence of Coverage has the details.",
      noData: "The plan data doesn't answer this question for {plan}. Call Member Services at {phone}, or read your plan's Evidence of Coverage.",
      changesLink: "What changes in {year}",
      changesTitle: "What changes in {year}",
      changesHelp: "Your plan's costs for {prev} compared with {year}, from Medicare's plan data. Your plan also mails an Annual Notice of Change each fall.",
      changesNone: "Nothing we track changes for {plan}.",
      changesNewPlan: "{plan} is new in {year}, so there is nothing to compare.",
      changesBefore: "{year}",
      changesAfter: "{year}",
      allTitle: "All your benefits",
      allHelp: "What your plan covers for the most common needs, and what you pay. Tap \"See the source\" to see exactly where each answer comes from.",
      allSee: "See the source",
      extrasLink: "Extra help you may qualify for",
      extrasTitle: "Extra help you may qualify for",
      extrasHelp: "These don't come with your plan automatically. You have to apply, or ask your plan to turn them on. Each card says who to call and what to ask.",
      extrasReal: "Unlike the sample plans, these are real programs with real phone numbers. Details are for Florida.",
      extrasAuto: "You may already have this",
      extrasWhat: "What it is",
      extrasWho: "Who may qualify",
      extrasHow: "How to sign up",
      extrasCall: "Call",
      extrasAsk: "Questions to ask on the call",
      extrasPlanPhone: "{name}: {phone}, the number on your card",
      extrasWeb: "Website",
      plansError: "Check at least one plan to continue.",
      summaryHave: "You have",
      summaryPlans: "Your plans",
      haveBoth: "Medicare and Medicaid",
      change: "Change",
      askTitle: "Ask about your plans",
      askLabel: "Type your question",
      askButton: "Find the answer",
      placeholder: "Example: does my plan cover dentures?",
      orPick: "Or pick a common question",
      youPay: "What you pay",
      source: "Where this comes from",
      sourceLine: "{doc}, page {page}, section {section}",
      sourceLineNoSection: "{doc}, page {page}",
      sheetCap: "{plan}: {doc}, page {page}",
      twoPlans: "You picked more than one plan, so here is what each one says. When you have both Medicare and Medicaid, Medicare pays first and Medicaid may cover what is left. The full version will combine them into one answer.",
      docLang: "The plan documents are in English. The explanation is in the language you chose.",
      noneTitle: "Your documents do not answer that question.",
      noneBody: "The sample plans have nothing on it, so there is no answer to show. The full version will say the same thing instead of guessing. Try one of the common questions, or call Member Services at {phone}.",
      emptyTitle: "Type a question first.",
      emptyBody: "For example: what do I pay for prescriptions?",
      howTitle: "How the full version will work",
      how1t: "Take a photo of your cards and plan booklets.",
      how1b: "Any plan, any state. The reading happens on your own phone or computer, so your papers stay with you.",
      how2t: "Ask your question in English or Spanish.",
      how2b: "Use your own words. No menus, no hold music.",
      how3t: "Get a plain answer and the page it came from.",
      how3b: "If your documents do not answer the question, the tool says so. It does not guess.",
      aboutTitle: "What this demo is, and is not",
      about1: "This page shows the idea with three made-up plans and fourteen prepared questions. It does not use an AI model yet, and it cannot read your documents.",
      about2: "The finished tool will be free and open source. It will never sell or recommend a plan, and it takes no commissions.",
      about3: "This is general information, not medical, legal or insurance advice. For your real coverage, check your own plan documents or call the number on your card.",
      footer: "Built by Rogelio Vargas, Sociale Innovo Labs. Open source under the MIT license."
    },
    es: {
      brand: "Medicare y Medicaid, Simplificado",
      notice: "Demostración con planes inventados. Nada aquí es un plan, precio o teléfono real.",
      headline: "Sepa qué cubre su plan y vea la página que lo dice.",
      lede: "Díganos qué tiene, elija sus planes y diga para qué necesita atención. La respuesta sale de los documentos de su propio plan, así que es la misma respuesta cada vez.",
      step1: "Lo que tiene",
      step2: "Sus planes",
      step3: "Lo que necesita",
      step4: "Su respuesta",
      needTitle: "¿Para qué necesita atención?",
      needHelp: "Toque el dibujo, escríbalo o elija un botón. Cualquiera de las tres formas sirve.",
      bodyTitle: "Toque la parte del cuerpo",
      bodyHelp: "Puede elegir más de una.",
      bodyList: "O márquela en esta lista",
      front: "Frente",
      backSide: "Espalda",
      male: "Hombre",
      female: "Mujer",
      bodySwitch: "Mostrar un cuerpo de hombre o de mujer",
      typeTitle: "O escriba lo que busca",
      typeLabel: "¿Qué necesita?",
      typePlaceholder: "Ejemplo: cirugía de cataratas",
      quickTitle: "O elija una de estas",
      needNext: "Siguiente",
      needError: "Toque una parte del cuerpo, escriba lo que necesita o elija uno de los botones.",
      servicesTitle: "¿Qué necesita?",
      servicesHelp: "Elija una opción para ver qué cubren sus planes.",
      servicesNote: "Esta demostración tiene su propia lista para ojos, oídos, y boca y dientes. Otras partes del cuerpo muestran atención general por ahora.",
      another: "Elegir otra necesidad",
      haveTitle: "¿Qué tiene actualmente?",
      haveHelp: "Marque todo lo que tenga. Muchas personas tienen los dos.",
      medicare: "Medicare",
      medicareDesc: "Una tarjeta roja, blanca y azul del gobierno federal. La mayoría la recibe a los 65 años.",
      medicaid: "Medicaid",
      medicaidDesc: "Una tarjeta de su estado, o de un plan de salud que trabaja con su estado.",
      notSure: "No estoy seguro de lo que tengo",
      notSureBody: "Busque en su cartera o entre sus papeles médicos. Una tarjeta roja, blanca y azul que dice Medicare Health Insurance significa que tiene Medicare. Una tarjeta de su estado, o de un plan de salud que menciona el programa de su estado, significa que tiene Medicaid. Si tiene una tarjeta de una compañía de seguros, puede ser un plan de Medicare, un plan de Medicaid o un solo plan para los dos. La versión completa leerá una foto de sus tarjetas y se lo dirá.",
      haveNext: "Siguiente: elija sus planes",
      haveError: "Marque Medicare, Medicaid o los dos para continuar.",
      plansTitle: "Elija sus planes",
      plansHelp1: "Marque el plan que aparece en su tarjeta.",
      plansHelpMany: "Marque cada plan que aparece en sus tarjetas. Algunas personas tienen un solo plan para Medicare y Medicaid. Otras tienen un plan para cada uno.",
      plansNote: "Esta demostración tiene tres planes de muestra. La versión completa encontrará su plan real con una foto de su tarjeta.",
      plansFor: { medicare: "Planes de muestra para personas con Medicare", medicaid: "Planes de muestra para personas con Medicaid", both: "Planes de muestra para personas con Medicare y Medicaid" },
      back: "Atrás",
      plansNext: "Siguiente: lo que necesita",
      viewBenefits: "Ver todos mis beneficios",
      noticeReal: "Datos de planes del condado de {county}, {state}, {year}, de los datos públicos de planes de Medicare (CMS). Confirme siempre con su plan.",
      plansForReal: { medicare: "Planes de Medicare en el condado de {county}, {year}", medicaid: "Planes de Medicaid", both: "Planes para personas con Medicare, Medicaid o los dos, en el condado de {county}, {year}" },
      plansNoteReal: "{n} planes que se venden en el condado de {county}. Los nombres y números de los planes vienen de CMS. Los planes de Medicaid de la Florida son de muestra por ahora.",
      planSearch: "Busque su plan: escriba la compañía o el nombre del plan de su tarjeta",
      planSearchNone: "Ningún plan coincide. Pruebe solo con el nombre de la compañía, como Humana o Devoted.",
      planShown: "Mostrando {n} de {total}",
      planSample: "(muestra)",
      planNew: "Nuevo en {year}",
      cmsSource: "{doc}, {section}",
      cmsCap: "Los datos del plan de donde viene esta respuesta",
      cmsField: "Campo",
      cmsValue: "Valor",
      cmsOpen: "Descargar el archivo de CMS",
      cmsRange: "Cuando hay un mínimo y un máximo, como $0 a $50, el costo depende del servicio o del lugar exacto. La Evidencia de Cobertura de su plan tiene los detalles.",
      noData: "Los datos del plan no responden esta pregunta para {plan}. Llame a Servicios para Miembros al {phone}, o lea la Evidencia de Cobertura de su plan.",
      changesLink: "Qué cambia en {year}",
      changesTitle: "Qué cambia en {year}",
      changesHelp: "Los costos de su plan en {prev} comparados con {year}, de los datos de planes de Medicare. Su plan también le envía un Aviso Anual de Cambios cada otoño.",
      changesNone: "No cambia nada de lo que revisamos para {plan}.",
      changesNewPlan: "{plan} es nuevo en {year}, así que no hay nada que comparar.",
      changesBefore: "{year}",
      changesAfter: "{year}",
      allTitle: "Todos sus beneficios",
      allHelp: "Lo que cubre su plan para las necesidades más comunes, y lo que usted paga. Toque \"Ver la fuente\" para ver exactamente de dónde viene cada respuesta.",
      allSee: "Ver la fuente",
      extrasLink: "Ayuda adicional para la que podría calificar",
      extrasTitle: "Ayuda adicional para la que podría calificar",
      extrasHelp: "Esto no viene con su plan automáticamente. Tiene que solicitarlo, o pedirle a su plan que lo active. Cada tarjeta dice a quién llamar y qué preguntar.",
      extrasReal: "A diferencia de los planes de muestra, estos son programas reales con teléfonos reales. Los detalles son para la Florida.",
      extrasAuto: "Es posible que ya lo tenga",
      extrasWhat: "Qué es",
      extrasWho: "Quién puede calificar",
      extrasHow: "Cómo inscribirse",
      extrasCall: "Llame a",
      extrasAsk: "Preguntas para hacer en la llamada",
      extrasPlanPhone: "{name}: {phone}, el número de su tarjeta",
      extrasWeb: "Sitio web",
      plansError: "Marque al menos un plan para continuar.",
      summaryHave: "Usted tiene",
      summaryPlans: "Sus planes",
      haveBoth: "Medicare y Medicaid",
      change: "Cambiar",
      askTitle: "Pregunte sobre sus planes",
      askLabel: "Escriba su pregunta",
      askButton: "Buscar la respuesta",
      placeholder: "Ejemplo: ¿mi plan cubre dentaduras?",
      orPick: "O elija una pregunta común",
      youPay: "Lo que usted paga",
      source: "De dónde sale esto",
      sourceLine: "{doc}, página {page}, sección {section}",
      sourceLineNoSection: "{doc}, página {page}",
      sheetCap: "{plan}: {doc}, página {page}",
      twoPlans: "Eligió más de un plan, así que aquí está lo que dice cada uno. Cuando tiene Medicare y Medicaid, Medicare paga primero y Medicaid puede cubrir lo que falta. La versión completa los unirá en una sola respuesta.",
      docLang: "Los documentos del plan están en inglés. La explicación está en el idioma que usted eligió.",
      noneTitle: "Sus documentos no responden esa pregunta.",
      noneBody: "Los planes de muestra no dicen nada sobre eso, así que no hay respuesta que mostrar. La versión completa dirá lo mismo en lugar de adivinar. Pruebe una de las preguntas comunes o llame a Servicios para Miembros al {phone}.",
      emptyTitle: "Primero escriba una pregunta.",
      emptyBody: "Por ejemplo: ¿cuánto pago por mis recetas?",
      howTitle: "Cómo funcionará la versión completa",
      how1t: "Tome una foto de sus tarjetas y de los folletos de su plan.",
      how1b: "Cualquier plan, cualquier estado. La lectura se hace en su propio teléfono o computadora, así que sus papeles se quedan con usted.",
      how2t: "Haga su pregunta en inglés o en español.",
      how2b: "Use sus propias palabras. Sin menús ni música de espera.",
      how3t: "Reciba una respuesta clara y la página de donde salió.",
      how3b: "Si sus documentos no responden la pregunta, la herramienta se lo dice. No adivina.",
      aboutTitle: "Qué es esta demostración y qué no es",
      about1: "Esta página muestra la idea con tres planes inventados y catorce preguntas preparadas. Todavía no usa un modelo de inteligencia artificial y no puede leer sus documentos.",
      about2: "La herramienta final será gratis y de código abierto. Nunca venderá ni recomendará un plan, y no cobra comisiones.",
      about3: "Esta es información general, no es consejo médico, legal ni de seguros. Para su cobertura real, revise los documentos de su plan o llame al número de su tarjeta.",
      footer: "Creado por Rogelio Vargas, Sociale Innovo Labs. Código abierto con licencia MIT."
    }
  };

  /* ---------- state ---------- */

  var state = {
    lang: "en",
    step: 1,                 // 1 to 4
    needView: "pick",        // step 3: "pick" (body, type, buttons) or "services"
    areas: [],               // body areas picked in step 3
    typed: "",               // text typed in step 3
    has: [],                 // "medicare", "medicaid"
    plans: [],               // plan ids
    topic: "have",           // topic id, or "none" / "empty"
    sex: "man",              // step 3 body picture: "man" or "woman"
    notSureOpen: false,
    planFilter: "",          // step 2 plan search
    error: ""
  };

  function load() {
    try {
      var raw = window.localStorage.getItem("mms-state");
      if (!raw) return;
      var s = JSON.parse(raw);
      if (s.lang === "en" || s.lang === "es") state.lang = s.lang;
      if (Array.isArray(s.has)) state.has = s.has.filter(function (h) { return h === "medicare" || h === "medicaid"; });
      if (Array.isArray(s.plans)) state.plans = s.plans.filter(function (id) { return !!planById(id); });
      if (s.step === 4 && state.plans.length) state.step = 4;
      if (s.sex === "man" || s.sex === "woman") state.sex = s.sex;
    } catch (e) { /* storage unavailable or unreadable: start fresh */ }
  }
  function save() {
    try {
      window.localStorage.setItem("mms-state", JSON.stringify({
        lang: state.lang, has: state.has, plans: state.plans, step: state.step, sex: state.sex
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- helpers ---------- */

  var $ = function (id) { return document.getElementById(id); };
  var realVars = function () {
    return REAL ? { county: REAL.meta.county, state: REAL.meta.state, year: REAL.meta.year, prev: REAL.meta.prevYear } : {};
  };
  var t = function (key, vars) {
    var s = UI[state.lang][key];
    if (s == null) s = UI.en[key] || "";
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  };
  var el = function (tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  var button = function (cls, text, onClick) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  };
  var norm = function (s) {
    return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  };
  function planById(id) { return PLANS.filter(function (p) { return p.id === id; })[0]; }
  function topicById(id) { return TOPICS.filter(function (x) { return x.id === id; })[0]; }
  function areaById(id) { return AREAS.filter(function (x) { return x.id === id; })[0]; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function reduceMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* Plans that fit what the person has: every program the plan needs
     must be one the person checked. */
  function plansFor(has) {
    return PLANS.filter(function (p) {
      return p.has.every(function (h) { return has.indexOf(h) !== -1; });
    });
  }
  /* The plan to pre-check: the one that matches exactly. */
  function defaultPlans(has) {
    if (REAL) return [];
    return plansFor(has).filter(function (p) { return p.has.length === has.length; })
      .map(function (p) { return p.id; });
  }

  /* Keyword match. Longer keyword phrases count for more, so "not covered"
     beats a stray "covered". Returns a topic id or null. */
  function match(question) {
    var q = " " + norm(question) + " ";
    var best = null, bestScore = 0;
    TOPICS.forEach(function (topic) {
      var score = 0;
      topic.kw.forEach(function (k) {
        if (q.indexOf(" " + norm(k) + " ") !== -1) score += norm(k).split(" ").length * 2;
      });
      if (score > bestScore) { bestScore = score; best = topic.id; }
    });
    return best;
  }

  /* ---------- rendering ---------- */

  function renderStatic() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll("[data-i18n]").forEach(function (n) {
      n.textContent = t(n.getAttribute("data-i18n"));
    });
    $("q").placeholder = t("placeholder");
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === state.lang));
    });
    document.title = t("brand") + (REAL ? "" : " (demo)");
    if (REAL) document.querySelectorAll('[data-i18n="notice"]').forEach(function (n) { n.textContent = t("noticeReal", realVars()); });
  }

  function renderSteps() {
    var list = $("steps");
    list.textContent = "";
    ["step1", "step2", "step3", "step4"].forEach(function (key, i) {
      var li = el("li", null, t(key));
      if (i + 1 === state.step) li.setAttribute("aria-current", "step");
      if (i + 1 < state.step) li.className = "done";
      list.appendChild(li);
    });
  }

  function option(checked, title, desc, onChange) {
    var label = el("label", "option");
    var input = document.createElement("input");
    input.type = "checkbox";
    input.checked = checked;
    input.addEventListener("change", function () { onChange(input.checked); });
    var text = el("span", "option-text");
    text.appendChild(el("span", "option-title", title));
    if (desc) text.appendChild(el("span", "option-desc", desc));
    label.appendChild(input);
    label.appendChild(text);
    return label;
  }

  function toggle(list, value, on) {
    var i = list.indexOf(value);
    if (on && i === -1) list.push(value);
    if (!on && i !== -1) list.splice(i, 1);
  }

  function renderSetup() {
    var box = $("setup");
    box.textContent = "";
    box.hidden = state.step === 4;
    if (state.step === 4) return;
    if (state.step === 3) { renderNeed(box); return; }

    if (state.step === 1) {
      box.appendChild(el("h2", null, t("haveTitle")));
      box.appendChild(el("p", "setup-help", t("haveHelp")));
      var opts = el("div", "options");
      ["medicare", "medicaid"].forEach(function (h) {
        opts.appendChild(option(state.has.indexOf(h) !== -1, t(h), t(h + "Desc"), function (on) {
          toggle(state.has, h, on);
          state.error = "";
          var err = box.querySelector(".error");
          if (err) err.remove();
        }));
      });
      box.appendChild(opts);

      var ns = button("link", t("notSure"), function () {
        state.notSureOpen = !state.notSureOpen;
        renderSetup();
      });
      ns.setAttribute("aria-expanded", String(state.notSureOpen));
      box.appendChild(ns);
      if (state.notSureOpen) box.appendChild(el("p", "not-sure", t("notSureBody")));

      if (state.error) box.appendChild(el("p", "error", state.error));
      var row = el("div", "setup-actions");
      row.appendChild(button("primary", t("haveNext"), function () {
        if (!state.has.length) { state.error = t("haveError"); renderSetup(); return; }
        state.error = "";
        var fits = plansFor(state.has).map(function (p) { return p.id; });
        state.plans = state.plans.filter(function (id) { return fits.indexOf(id) !== -1; });
        if (!state.plans.length) state.plans = defaultPlans(state.has);
        go(2);
      }));
      box.appendChild(row);
      return;
    }

    // step 2
    var fits = plansFor(state.has);
    var who = state.has.length === 2 ? "both" : state.has[0];
    box.appendChild(el("h2", null, t("plansTitle")));
    box.appendChild(el("p", "setup-help", t(fits.length > 1 ? "plansHelpMany" : "plansHelp1")));
    if (REAL) {
      var rv = realVars();
      box.appendChild(el("p", "setup-group", UI[state.lang].plansForReal[who].replace("{county}", rv.county).replace("{year}", rv.year)));
      // Dual plans first for people with both, then by company.
      fits = fits.slice().sort(function (a, b) {
        var da = a.has.length === state.has.length ? 0 : 1, db = b.has.length === state.has.length ? 0 : 1;
        return da - db || (a.sample ? 1 : 0) - (b.sample ? 1 : 0);
      });
    } else {
      box.appendChild(el("p", "setup-group", UI[state.lang].plansFor[who]));
    }
    var list = el("div", "options");
    var shown = el("p", "plan-count");
    var none = el("p", "setup-note", t("planSearchNone"));
    none.hidden = true;
    var rows = fits.map(function (p) {
      var title = p.name + (p.sample ? " " + t("planSample") : "");
      var desc = p.kind[state.lang] + (p.newPlan ? " · " + t("planNew", { year: p.year }) : "");
      var row = option(state.plans.indexOf(p.id) !== -1, title, desc, function (on) {
        toggle(state.plans, p.id, on);
        state.error = "";
        var err = box.querySelector(".error");
        if (err) err.remove();
      });
      row.setAttribute("data-search", norm(p.name + " " + (p.org || "") + " " + p.id));
      list.appendChild(row);
      return row;
    });
    if (REAL && fits.length > 6) {
      var lab = el("label", "plan-search-label", t("planSearch"));
      lab.setAttribute("for", "plan-search");
      var search = document.createElement("input");
      search.id = "plan-search"; search.type = "search"; search.className = "plan-search"; search.autocomplete = "off";
      search.value = state.planFilter || "";
      var filter = function () {
        state.planFilter = search.value;
        var q = norm(search.value), n = 0;
        rows.forEach(function (r, i) {
          var hit = !q || r.getAttribute("data-search").indexOf(q) !== -1 || state.plans.indexOf(fits[i].id) !== -1;
          r.hidden = !hit; if (hit) n++;
        });
        shown.textContent = t("planShown", { n: n, total: fits.length });
        none.hidden = n > 0;
      };
      search.addEventListener("input", filter);
      box.appendChild(lab);
      box.appendChild(search);
      box.appendChild(shown);
      filter();
    }
    box.appendChild(list);
    box.appendChild(none);
    box.appendChild(el("p", "setup-note", REAL ? t("plansNoteReal", { n: fits.filter(function (p) { return p.real; }).length, county: realVars().county }) : t("plansNote")));
    if (state.error) box.appendChild(el("p", "error", state.error));
    var actions = el("div", "setup-actions");
    actions.appendChild(button("secondary", t("back"), function () { state.error = ""; go(1); }));
    actions.appendChild(button("primary", t("plansNext"), function () {
      if (!state.plans.length) { state.error = t("plansError"); renderSetup(); return; }
      state.error = "";
      // keep the order the plans are listed in, so Medicare comes before Medicaid
      state.plans = PLANS.map(function (p) { return p.id; }).filter(function (id) { return state.plans.indexOf(id) !== -1; });
      state.topic = "have";
      state.needView = "pick";
      go(3);
    }));
    actions.appendChild(button("secondary", t("viewBenefits"), function () {
      if (!state.plans.length) { state.error = t("plansError"); renderSetup(); return; }
      state.error = "";
      state.plans = PLANS.map(function (p) { return p.id; }).filter(function (id) { return state.plans.indexOf(id) !== -1; });
      state.topic = "all";
      go(4);
    }));
    box.appendChild(actions);
  }


  /* ---------- step 3: what do you need care for? ---------- */

  /* A man or a woman (body.js), front and back. The tap areas are for pointer use;
     the checklist under the picture is the keyboard and screen reader control. */
  function bodySvg() {
    var on = function (id) { return state.areas.indexOf(id) !== -1 ? " on" : ""; };
    var L = function (id) { return esc(areaById(id).label[state.lang]); };
    var figure = function (cx, side) { return window.MMS_BODY.figure(cx, state.sex, side); };
    var spot = function (id, shapes) { return '<g class="spot' + on(id) + '" data-area="' + id + '">' + shapes + '</g>'; };
    var label = function (id, y, tx, ty) {
      return '<line class="lead" x1="182" y1="' + (y - 6) + '" x2="' + tx + '" y2="' + ty + '"/>' +
        '<text class="lbl' + on(id) + '" x="176" y="' + y + '" text-anchor="end">' + L(id) + '</text>';
    };
    var f = 270, b = 510;
    // On a phone the side labels are hidden, so crop to the two figures to keep the tap areas large.
    var small = window.matchMedia && window.matchMedia("(max-width: 599px)").matches;
    return '<svg viewBox="' + (small ? "196 8 388 438" : "0 0 730 446") + '" aria-hidden="true" focusable="false">' +
      window.MMS_BODY.defs() + figure(f, "front") + figure(b, "back") +
      spot("chest", '<rect x="' + (f - 34) + '" y="92" width="68" height="54" rx="12"/>') +
      spot("stomach", '<rect x="' + (f - 32) + '" y="150" width="64" height="50" rx="12"/>') +
      spot("joints", '<circle cx="' + (f - 22) + '" cy="218" r="12"/><circle cx="' + (f + 22) + '" cy="218" r="12"/>' +
                     '<circle cx="' + (f - 20) + '" cy="300" r="16"/><circle cx="' + (f + 20) + '" cy="300" r="16"/>') +
      spot("feet", '<ellipse cx="' + (f - 22) + '" cy="402" rx="21" ry="12"/><ellipse cx="' + (f + 22) + '" cy="402" rx="21" ry="12"/>') +
      spot("ears", '<ellipse cx="' + (f - 31) + '" cy="50" rx="9" ry="13"/><ellipse cx="' + (f + 31) + '" cy="50" rx="9" ry="13"/>') +
      spot("eyes", '<ellipse cx="' + f + '" cy="42" rx="20" ry="8"/>') +
      spot("mouth", '<ellipse cx="' + f + '" cy="62" rx="12" ry="6"/>') +
      spot("back", '<rect x="' + (b - 34) + '" y="92" width="68" height="110" rx="12"/>') +
      label("eyes", 30, f - 20, 42) +
      label("ears", 58, f - 40, 52) +
      label("mouth", 86, f - 12, 64) +
      label("chest", 126, f - 34, 120) +
      label("stomach", 182, f - 32, 176) +
      label("joints", 306, f - 36, 300) +
      label("feet", 408, f - 43, 402) +
      '<line class="lead" x1="554" y1="146" x2="' + (b + 34) + '" y2="146"/>' +
      '<text class="lbl' + on("back") + '" x="560" y="152">' + L("back") + '</text>' +
      '<text class="cap" x="' + f + '" y="440" text-anchor="middle">' + esc(t("front")) + '</text>' +
      '<text class="cap" x="' + b + '" y="440" text-anchor="middle">' + esc(t("backSide")) + '</text>' +
      '</svg>';
  }

  function renderNeed(box) {
    if (state.needView === "services") { renderServices(box); return; }

    box.appendChild(el("h2", null, t("needTitle")));
    box.appendChild(el("p", "setup-help", t("needHelp")));

    var grid = el("div", "need");

    // left: the body
    var left = el("div", "need-panel");
    left.appendChild(el("h3", null, t("bodyTitle")));
    left.appendChild(el("p", "panel-help", t("bodyHelp")));
    var pic = el("div", "body-map");
    pic.innerHTML = bodySvg();
    // Small man / woman switch in the top right corner of the picture.
    var sw = el("div", "body-switch");
    sw.setAttribute("role", "group");
    sw.setAttribute("aria-label", t("bodySwitch"));
    ["man", "woman"].forEach(function (sex) {
      var b = button("body-switch-btn", t(sex === "man" ? "male" : "female"), function () {
        if (state.sex === sex) return;
        state.sex = sex;
        save();
        renderSetup();
        var again = document.querySelector('.body-switch-btn[data-sex="' + sex + '"]');
        if (again) again.focus();
      });
      b.setAttribute("data-sex", sex);
      b.setAttribute("aria-pressed", state.sex === sex ? "true" : "false");
      sw.appendChild(b);
    });
    pic.appendChild(sw);
    pic.querySelectorAll(".spot").forEach(function (g) {
      g.addEventListener("click", function () {
        var id = g.getAttribute("data-area");
        toggle(state.areas, id, state.areas.indexOf(id) === -1);
        state.error = "";
        renderSetup();
      });
    });
    left.appendChild(pic);
    left.appendChild(el("p", "panel-sub", t("bodyList")));
    var checks = el("div", "area-list");
    AREAS.forEach(function (a) {
      var lab = el("label", "area");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = state.areas.indexOf(a.id) !== -1;
      input.addEventListener("change", function () {
        toggle(state.areas, a.id, input.checked);
        state.error = "";
        renderSetup();
        var again = document.querySelector('.area input[data-area="' + a.id + '"]');
        if (again) again.focus();
      });
      input.setAttribute("data-area", a.id);
      lab.appendChild(input);
      lab.appendChild(el("span", null, a.label[state.lang]));
      checks.appendChild(lab);
    });
    left.appendChild(checks);
    grid.appendChild(left);

    // right: type it, or pick a need that has no body part
    var right = el("div", "need-panel");
    right.appendChild(el("h3", null, t("typeTitle")));
    var form = el("form", "type-form");
    var lab = el("label", null, t("typeLabel"));
    lab.setAttribute("for", "need-q");
    var input = document.createElement("input");
    input.id = "need-q";
    input.type = "text";
    input.autocomplete = "off";
    input.placeholder = t("typePlaceholder");
    input.value = state.typed;
    input.addEventListener("input", function () { state.typed = input.value; });
    form.appendChild(lab);
    form.appendChild(input);
    form.addEventListener("submit", function (e) { e.preventDefault(); needNext(); });
    right.appendChild(form);

    right.appendChild(el("h3", "quick-title", t("quickTitle")));
    var quick = el("div", "quick");
    NEEDS.forEach(function (n) {
      quick.appendChild(button("choice", n.label[state.lang], function () { state.topic = n.topic; go(4); }));
    });
    right.appendChild(quick);
    grid.appendChild(right);
    box.appendChild(grid);

    if (state.error) box.appendChild(el("p", "error", state.error));
    var actions = el("div", "setup-actions");
    actions.appendChild(button("secondary", t("back"), function () { state.error = ""; go(2); }));
    actions.appendChild(button("primary", t("needNext"), needNext));
    box.appendChild(actions);
  }

  function needNext() {
    var typed = state.typed.trim();
    state.error = "";
    if (typed) { state.topic = match(typed) || "none"; go(4); return; }
    if (state.areas.length) {
      // keep the order of the list, head to feet
      state.areas = AREAS.map(function (a) { return a.id; }).filter(function (id) { return state.areas.indexOf(id) !== -1; });
      state.needView = "services";
      go(3);
      return;
    }
    state.error = t("needError");
    renderSetup();
  }

  function renderServices(box) {
    box.appendChild(el("h2", null, t("servicesTitle")));
    box.appendChild(el("p", "setup-help", t("servicesHelp")));
    var general = false;
    state.areas.forEach(function (id) {
      var area = areaById(id);
      if (!area.detailed) general = true;
      box.appendChild(el("h3", "service-area", area.label[state.lang]));
      var list = el("div", "quick");
      area.services.forEach(function (sv) {
        list.appendChild(button("choice", sv.label[state.lang], function () { state.topic = sv.topic; go(4); }));
      });
      box.appendChild(list);
    });
    if (general) box.appendChild(el("p", "setup-note", t("servicesNote")));
    var actions = el("div", "setup-actions");
    actions.appendChild(button("secondary", t("back"), function () { state.needView = "pick"; go(3); }));
    box.appendChild(actions);
  }

  function renderSummary() {
    var box = $("summary");
    box.textContent = "";
    box.hidden = state.step !== 4;
    if (state.step !== 4) return;
    var dl = el("dl");
    dl.appendChild(el("dt", null, t("summaryHave")));
    dl.appendChild(el("dd", null, state.has.length === 2 ? t("haveBoth") : t(state.has[0])));
    dl.appendChild(el("dt", null, t("summaryPlans")));
    dl.appendChild(el("dd", null, state.plans.map(function (id) { return planById(id).name; }).join(", ")));
    box.appendChild(dl);
    var acts = el("div", "summary-actions");
    acts.appendChild(button("primary", t("another"), function () { state.needView = "pick"; state.typed = ""; go(3); }));
    acts.appendChild(button("secondary", t("change"), function () { go(1); }));
    box.appendChild(acts);
  }

  function renderTopics() {
    var list = $("topics");
    list.textContent = "";
    var pins = [["all", t("allTitle")]];
    if (REAL) pins.push(["changes", t("changesLink", realVars())]);
    pins.push(["extras", t("extrasLink")]);
    pins.forEach(function (pin) {
      var li = el("li", "pinned");
      var b = button(null, pin[1], function () { $("q").value = ""; show(pin[0], true); });
      if (pin[0] === state.topic) b.setAttribute("aria-current", "true");
      li.appendChild(b);
      list.appendChild(li);
    });
    TOPICS.forEach(function (topic) {
      var li = el("li");
      var b = button(null, topic.q[state.lang], function () { $("q").value = ""; show(topic.id, true); });
      if (topic.id === state.topic) b.setAttribute("aria-current", "true");
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function sheet(plan, cite) {
    var page = plan.pages.filter(function (p) { return p.page === cite.page; })[0];
    var fig = el("figure", "sheet-wrap");
    fig.appendChild(el("figcaption", null, t("sheetCap", { plan: plan.name, doc: plan.docTitle, page: page.page })));
    var paper = el("div", "sheet");
    paper.appendChild(el("p", "sheet-plan", plan.name + ", " + plan.docTitle));
    var isNumbered = /^[0-9.]+$/.test(page.section);
    paper.appendChild(el("h3", null, (isNumbered ? "Section " + page.section + "  " : "") + page.title));
    page.paras.forEach(function (p) {
      var para = el("p");
      if (p.id === cite.para) para.appendChild(el("mark", null, p.text));
      else para.textContent = p.text;
      paper.appendChild(para);
    });
    paper.appendChild(el("p", "sheet-folio", String(page.page)));
    fig.appendChild(paper);
    return fig;
  }

  /* The CMS fields an answer was built from, shown like the page of a plan
     document: the file, the section, and each field with its value. */
  function cmsCard(plan, cite) {
    var fig = el("figure", "sheet-wrap");
    fig.appendChild(el("figcaption", null, t("cmsCap")));
    var paper = el("div", "sheet cms-sheet");
    var hasRange = cite.fields.some(function (f) { return /_max/.test(f[0]); });
    paper.appendChild(el("p", "sheet-plan", plan.name + " · " + plan.id));
    paper.appendChild(el("h3", null, cite.doc + (cite.file !== "landscape" ? " · " + cite.file : "")));
    paper.appendChild(el("p", "cms-section", cite.section));
    var table = el("table", "cms-fields");
    var head = el("tr");
    head.appendChild(el("th", null, t("cmsField")));
    head.appendChild(el("th", null, t("cmsValue")));
    table.appendChild(head);
    cite.fields.forEach(function (f) {
      var tr = el("tr");
      var td = el("td");
      td.appendChild(el("span", "cms-title", f[1]));
      td.appendChild(el("code", null, f[0]));
      tr.appendChild(td);
      var v = el("td");
      v.appendChild(el("mark", null, String(f[2])));
      tr.appendChild(v);
      table.appendChild(tr);
    });
    paper.appendChild(table);
    if (hasRange) paper.appendChild(el("p", "cms-note", t("cmsRange")));
    var a = el("a", "cms-link", t("cmsOpen"));
    a.href = cite.url; a.rel = "noopener"; a.target = "_blank";
    var pl = el("p"); pl.appendChild(a);
    paper.appendChild(pl);
    fig.appendChild(paper);
    return fig;
  }

  function renderChanges(box, plans) {
    var rv = realVars();
    box.appendChild(el("h2", null, t("changesTitle", rv)));
    box.appendChild(el("p", "plain", t("changesHelp", rv)));
    plans.forEach(function (plan) {
      var part = el("section", "plan-answer");
      part.appendChild(el("h3", "plan-name", plan.name));
      if (!plan.real) { part.appendChild(el("p", "plain", t("changesNone", { plan: plan.name }))); box.appendChild(part); return; }
      if (plan.newPlan) { part.appendChild(el("p", "plain", t("changesNewPlan", { plan: plan.name, year: rv.year }))); box.appendChild(part); return; }
      var list = CHANGES.filter(function (c) { return c.plan_id === plan.id; });
      if (!list.length) { part.appendChild(el("p", "plain", t("changesNone", { plan: plan.name }))); box.appendChild(part); return; }
      var ul = el("ul", "benefit-list");
      list.forEach(function (c) {
        var topic = topicById(c.topic);
        var li = el("li", "change-row");
        li.appendChild(el("span", "benefit-q", topic.q[state.lang]));
        var was = el("span", "change-old");
        was.appendChild(el("span", "change-year", String(rv.prev)));
        was.appendChild(el("s", null, c.before.pay[state.lang]));
        var now = el("span", "change-new");
        now.appendChild(el("span", "change-year", String(rv.year)));
        now.appendChild(el("span", null, c.after.pay[state.lang]));
        li.appendChild(was);
        li.appendChild(now);
        ul.appendChild(li);
      });
      part.appendChild(ul);
      box.appendChild(part);
    });
  }

  function renderAnswer() {
    var box = $("answer");
    box.textContent = "";
    if (state.step !== 4) return;
    var plans = state.plans.map(planById);

    if (state.topic === "none" || state.topic === "empty") {
      box.appendChild(el("h2", null, t(state.topic === "none" ? "noneTitle" : "emptyTitle")));
      box.appendChild(el("p", "plain", t(state.topic === "none" ? "noneBody" : "emptyBody", { phone: plans[0].phone })));
      return;
    }

    if (state.topic === "all") { renderAllBenefits(box, plans); return; }
    if (state.topic === "extras") { renderExtras(box, plans); return; }
    if (state.topic === "changes") { renderChanges(box, plans); return; }

    var topic = topicById(state.topic);
    box.appendChild(el("h2", null, topic.q[state.lang]));
    if (plans.length > 1) box.appendChild(el("p", "two-plans", t("twoPlans")));
    if (state.lang === "es") box.appendChild(el("p", "doc-lang", t("docLang")));

    plans.forEach(function (plan) {
      var ans = plan.answers[topic.id];
      var part = el("section", "plan-answer");
      if (plans.length > 1) part.appendChild(el("h3", "plan-name", plan.name));
      if (!ans) {
        part.appendChild(el("p", "plain", t("noData", { plan: plan.name, phone: plan.phone || "" })));
        box.appendChild(part);
        return;
      }
      part.appendChild(el("p", "plain", ans.a[state.lang]));

      var pay = el("p", "pay");
      pay.appendChild(el("span", "pay-label", t("youPay")));
      pay.appendChild(el("span", "pay-value", ans.pay[state.lang]));
      part.appendChild(pay);

      var src = el("p", "source");
      src.appendChild(el("span", "source-label", t("source")));
      if (ans.cite.kind === "cms") {
        src.appendChild(el("span", "source-value", t("cmsSource", { doc: ans.cite.doc, section: ans.cite.section })));
        part.appendChild(src);
        part.appendChild(cmsCard(plan, ans.cite));
      } else {
        var page = plan.pages.filter(function (p) { return p.page === ans.cite.page; })[0];
        var numbered = /^[0-9.]+$/.test(page.section);
        src.appendChild(el("span", "source-value", t(numbered ? "sourceLine" : "sourceLineNoSection", {
          doc: plan.docTitle, page: page.page, section: page.section
        })));
        part.appendChild(src);
        part.appendChild(sheet(plan, ans.cite));
      }
      box.appendChild(part);
    });
  }

  /* Every topic for each plan, one row each: the question, what you pay,
     and a button to the full answer with its page. */
  function renderAllBenefits(box, plans) {
    box.appendChild(el("h2", null, t("allTitle")));
    box.appendChild(el("p", "plain", t("allHelp")));
    plans.forEach(function (plan) {
      var part = el("section", "plan-answer");
      part.appendChild(el("h3", "plan-name", plan.name));
      var list = el("ul", "benefit-list");
      TOPICS.forEach(function (topic) {
        var ans = plan.answers[topic.id];
        if (!ans) return;
        var where = ans.cite.kind === "cms" ? "CMS" : ans.cite.page;
        var li = el("li", "benefit-row");
        li.appendChild(el("span", "benefit-q", topic.q[state.lang]));
        li.appendChild(el("span", "benefit-pay", ans.pay[state.lang]));
        var b = button("link benefit-see", t("allSee") + " (" + where + ")", function () { show(topic.id, true); });
        b.setAttribute("aria-label", t("allSee") + ": " + topic.q[state.lang]);
        li.appendChild(b);
        list.appendChild(li);
      });
      part.appendChild(list);
      box.appendChild(part);
    });
    var more = el("p", "plain");
    more.appendChild(button("primary", t("extrasLink"), function () { show("extras", true); }));
    box.appendChild(more);
  }

  /* Programs you have to apply for, or plan extras you have to qualify for. */
  function programFits(prog, plans) {
    var medicare = state.has.indexOf("medicare") !== -1, medicaid = state.has.indexOf("medicaid") !== -1;
    switch (prog.show) {
      case "medicare": return medicare;
      case "medicareOnly": return medicare && !medicaid;
      case "medicaid": return medicaid;
      case "medicarePlan": return plans.some(function (p) { return p.has.indexOf("medicare") !== -1; });
      default: return true;
    }
  }

  function renderExtras(box, plans) {
    var L = state.lang;
    box.appendChild(el("h2", null, t("extrasTitle")));
    box.appendChild(el("p", "plain", t("extrasHelp")));
    box.appendChild(el("p", "doc-lang", t("extrasReal")));
    var medicaid = state.has.indexOf("medicaid") !== -1;
    (window.PROGRAMS || []).filter(function (p) { return programFits(p, plans); }).forEach(function (prog) {
      var card = el("section", "program");
      card.appendChild(el("h3", null, prog.name[L]));
      if (prog.auto && prog.autoWhen === "medicaid" && medicaid) {
        var auto = el("p", "program-auto");
        auto.appendChild(el("strong", null, t("extrasAuto") + ". "));
        auto.appendChild(document.createTextNode(prog.auto[L]));
        card.appendChild(auto);
      }
      var dl = el("dl", "program-facts");
      [["extrasWhat", prog.what], ["extrasWho", prog.who], ["extrasHow", prog.how]].forEach(function (row) {
        dl.appendChild(el("dt", null, t(row[0])));
        dl.appendChild(el("dd", null, row[1][L]));
      });
      dl.appendChild(el("dt", null, t("extrasCall")));
      var call = el("dd");
      if (prog.call.plan) {
        call.appendChild(el("span", null, plans.map(function (p) {
          return t("extrasPlanPhone", { name: p.name, phone: p.phone });
        }).join("; ")));
      } else {
        call.appendChild(el("span", null, prog.call.name[L] + ": "));
        var tel = el("a", "program-phone", prog.call.phone);
        tel.href = "tel:" + prog.call.phone.replace(/[^0-9]/g, "");
        call.appendChild(tel);
        if (prog.call.tty) call.appendChild(el("span", null, " (TTY " + prog.call.tty + ")"));
        if (prog.call.url) {
          call.appendChild(el("br"));
          var a = el("a", null, prog.call.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""));
          a.href = prog.call.url; a.rel = "noopener"; a.target = "_blank";
          call.appendChild(a);
        }
      }
      dl.appendChild(call);
      card.appendChild(dl);
      card.appendChild(el("p", "program-ask-title", t("extrasAsk")));
      var ol = el("ol", "program-ask");
      prog.ask[L].forEach(function (q) { ol.appendChild(el("li", null, q)); });
      card.appendChild(ol);
      box.appendChild(card);
    });
    var c = window.COUNSELING;
    if (c) {
      var help = el("section", "program program-help");
      help.appendChild(el("h3", null, c.name[L]));
      help.appendChild(el("p", null, c.body[L]));
      var tel2 = el("a", "program-phone", c.phone);
      tel2.href = "tel:" + c.phone.replace(/[^0-9]/g, "");
      var line = el("p");
      line.appendChild(tel2);
      help.appendChild(line);
      box.appendChild(help);
    }
  }

  /* "How Medicare and Medicaid work", folded under the intro. Keeps its
     open or closed state when the language changes. */
  function renderHowItWorks() {
    var box = $("how-it-works");
    var data = window.HOW_IT_WORKS && window.HOW_IT_WORKS[state.lang];
    if (!box || !data) return;
    box.textContent = "";
    box.appendChild(el("summary", null, data.summary));
    var paras = function (list) { (list || []).forEach(function (p) { box.appendChild(el("p", null, p)); }); };
    data.sections.forEach(function (sec) {
      box.appendChild(el("h3", null, sec.title));
      paras(sec.body);
      if (sec.options) {
        var grid = el("div", "explainer-options");
        sec.options.forEach(function (opt) {
          var card = el("section", "explainer-option");
          card.appendChild(el("h4", null, opt.title));
          var ul = el("ul");
          opt.points.forEach(function (pt) { ul.appendChild(el("li", null, pt)); });
          card.appendChild(ul);
          grid.appendChild(card);
        });
        box.appendChild(grid);
      }
      paras(sec.after);
    });
  }

  function renderAll() {
    renderStatic();
    renderHowItWorks();
    renderSteps();
    renderSetup();
    renderSummary();
    $("bench").hidden = state.step !== 4;
    if (state.step === 4) { renderTopics(); renderAnswer(); }
  }

  function go(step) {
    state.step = step;
    save();
    renderAll();
    var target = step === 4 ? $("answer") : $("setup");
    var heading = target.querySelector("h2");
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
    $("steps").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }

  function show(id, scroll) {
    state.topic = id;
    renderTopics();
    renderAnswer();
    if (scroll && window.matchMedia("(max-width: 899px)").matches) {
      $("answer").scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
    }
  }

  /* ---------- events ---------- */

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      state.lang = b.getAttribute("data-lang");
      if (state.error) state.error = "";
      save();
      renderAll();
    });
  });

  $("ask-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var value = $("q").value.trim();
    if (!value) { show("empty", true); return; }
    show(match(value) || "none", true);
  });

  // Exposed for the smoke test in tools/check.js
  window.MMS = { match: match, plansFor: plansFor, defaultPlans: defaultPlans };

  load();
  renderAll();
})();
