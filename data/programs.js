/* Help that does not come with a plan automatically: programs you have to
   apply for, or plan extras you have to qualify for. Unlike the sample plans,
   these are real programs. Phone numbers and websites are the real ones as of
   December 2026; check them each year. Florida details are for the first
   launch area (Miami-Dade).

   show: who sees the card. "medicare" means the person checked Medicare,
         "medicareOnly" means Medicare but not Medicaid, "medicaid" means
         Medicaid, "medicarePlan" means they picked a plan that covers
         Medicare, "all" means everyone.
   auto: when the person already gets it without applying, shown instead of
         the sign-up steps.
   ask:  the questions a good representative would ask, or that the person
         should ask on the call. */
window.PROGRAMS = [
  {
    "id": "extra-help",
    "show": "medicare",
    "name": { "en": "Extra Help with drug costs", "es": "Ayuda Adicional con el costo de medicamentos" },
    "what": {
      "en": "Lowers what you pay for prescriptions under Medicare: lower or no premium and deductible for drug coverage, and small copays.",
      "es": "Baja lo que paga por sus recetas con Medicare: prima y deducible más bajos o en cero para la cobertura de medicamentos, y copagos pequeños."
    },
    "who": {
      "en": "People with Medicare who have limited income and savings. The limits change every year. Your home, one car and burial savings do not count.",
      "es": "Personas con Medicare que tienen ingresos y ahorros limitados. Los límites cambian cada año. Su casa, un carro y los ahorros para el entierro no cuentan."
    },
    "auto": {
      "en": "If you have Medicaid, a Medicare Savings Program or SSI, you get Extra Help automatically. You do not need to apply.",
      "es": "Si tiene Medicaid, un Programa de Ahorros de Medicare o SSI, recibe la Ayuda Adicional automáticamente. No necesita solicitarla."
    },
    "autoWhen": "medicaid",
    "how": {
      "en": "Apply with Social Security online at ssa.gov/extrahelp, or by phone. It is free, and applying also starts an application for a Medicare Savings Program with the state.",
      "es": "Solicítela con el Seguro Social en ssa.gov/extrahelp o por teléfono. Es gratis, y al solicitarla también se empieza una solicitud para un Programa de Ahorros de Medicare con el estado."
    },
    "call": { "name": { "en": "Social Security", "es": "Seguro Social" }, "phone": "1-800-772-1213", "tty": "1-800-325-0778", "url": "https://www.ssa.gov/extrahelp" },
    "ask": {
      "en": [
        "Do I already get Extra Help? Since when?",
        "What income and savings limits apply to me this year?",
        "If I qualify, does it start right away, and will my drug plan be told?",
        "Will you also send my information to the state for a Medicare Savings Program?"
      ],
      "es": [
        "¿Ya recibo la Ayuda Adicional? ¿Desde cuándo?",
        "¿Qué límites de ingresos y ahorros me aplican este año?",
        "Si califico, ¿empieza enseguida y le avisan a mi plan de medicamentos?",
        "¿También envían mi información al estado para un Programa de Ahorros de Medicare?"
      ]
    }
  },
  {
    "id": "msp",
    "show": "medicare",
    "name": { "en": "Medicare Savings Programs", "es": "Programas de Ahorros de Medicare" },
    "what": {
      "en": "The state pays your Medicare Part B premium, and in some cases your Medicare deductibles and copays too. The programs are called QMB, SLMB and QI.",
      "es": "El estado paga su prima de la Parte B de Medicare y, en algunos casos, también sus deducibles y copagos de Medicare. Los programas se llaman QMB, SLMB y QI."
    },
    "who": {
      "en": "People with Medicare and limited income and savings. The limits are higher than for full Medicaid, so many people who don't get Medicaid still qualify.",
      "es": "Personas con Medicare con ingresos y ahorros limitados. Los límites son más altos que los de Medicaid completo, así que muchas personas que no reciben Medicaid sí califican."
    },
    "auto": {
      "en": "Many people with both Medicare and Medicaid are already in one. Check that your Social Security check has no Part B premium taken out.",
      "es": "Muchas personas con Medicare y Medicaid ya están en uno. Revise que a su cheque del Seguro Social no le descuenten la prima de la Parte B."
    },
    "autoWhen": "medicaid",
    "how": {
      "en": "In Florida, apply with the Department of Children and Families (ACCESS Florida), online or by phone.",
      "es": "En la Florida, solicítelo con el Departamento de Niños y Familias (ACCESS Florida), en línea o por teléfono."
    },
    "call": { "name": { "en": "ACCESS Florida", "es": "ACCESS Florida" }, "phone": "1-866-762-2237", "url": "https://www.myflfamilies.com/medicaid" },
    "ask": {
      "en": [
        "Which Medicare Savings Program could I qualify for: QMB, SLMB or QI?",
        "If I qualify for QMB, will you also pay my Medicare deductibles and copays?",
        "When will the Part B premium stop coming out of my Social Security check?",
        "Do I need to renew every year?"
      ],
      "es": [
        "¿Para cuál Programa de Ahorros de Medicare podría calificar: QMB, SLMB o QI?",
        "Si califico para QMB, ¿también pagan mis deducibles y copagos de Medicare?",
        "¿Cuándo dejarán de descontar la prima de la Parte B de mi cheque del Seguro Social?",
        "¿Tengo que renovarlo cada año?"
      ]
    }
  },
  {
    "id": "medicaid",
    "show": "medicareOnly",
    "name": { "en": "Medicaid, on top of Medicare", "es": "Medicaid, además de Medicare" },
    "what": {
      "en": "If you also qualify for Medicaid, it can pay most of what Medicare leaves to you, and may add dental, rides, and care at home. You could also join a plan made for people with both.",
      "es": "Si también califica para Medicaid, puede pagar casi todo lo que Medicare le deja a usted, y puede agregar dental, transporte y cuidado en el hogar. También podría unirse a un plan hecho para personas con los dos."
    },
    "who": {
      "en": "People with Medicare and low income and savings, or with high medical bills. Florida also has a Medically Needy program for people whose income is a bit too high.",
      "es": "Personas con Medicare con ingresos y ahorros bajos, o con gastos médicos altos. La Florida también tiene un programa de Necesidad Médica para personas con ingresos un poco más altos."
    },
    "how": {
      "en": "In Florida, apply with the Department of Children and Families (ACCESS Florida), online or by phone.",
      "es": "En la Florida, solicítelo con el Departamento de Niños y Familias (ACCESS Florida), en línea o por teléfono."
    },
    "call": { "name": { "en": "ACCESS Florida", "es": "ACCESS Florida" }, "phone": "1-866-762-2237", "url": "https://www.myflfamilies.com/medicaid" },
    "ask": {
      "en": [
        "With my income and savings, could I qualify for Medicaid as someone with Medicare?",
        "If I'm a little over the limit, does the Medically Needy program apply to me?",
        "What papers do I need to send, and by when?",
        "If I qualify, when does coverage start, and can it pay bills from past months?"
      ],
      "es": [
        "Con mis ingresos y ahorros, ¿podría calificar para Medicaid teniendo Medicare?",
        "Si me paso un poco del límite, ¿me aplica el programa de Necesidad Médica?",
        "¿Qué papeles tengo que enviar y para cuándo?",
        "Si califico, ¿cuándo empieza la cobertura y puede pagar cuentas de meses pasados?"
      ]
    }
  },
  {
    "id": "payment-plan",
    "show": "medicare",
    "name": { "en": "Spread your drug costs over the year", "es": "Repartir el costo de sus medicamentos durante el año" },
    "what": {
      "en": "The Medicare Prescription Payment Plan lets you pay your drug costs in monthly amounts instead of all at the pharmacy. It does not lower the total. It helps most when costs are high early in the year.",
      "es": "El Plan de Pago de Recetas de Medicare le permite pagar sus medicamentos en cuotas mensuales en vez de todo en la farmacia. No baja el total. Ayuda más cuando los costos son altos a principios del año."
    },
    "who": {
      "en": "Anyone with Medicare drug coverage. If you get Extra Help, it usually doesn't help you.",
      "es": "Cualquier persona con cobertura de medicamentos de Medicare. Si recibe la Ayuda Adicional, por lo general no le conviene."
    },
    "how": {
      "en": "Call your plan's Member Services and ask to join. You can join any time during the year.",
      "es": "Llame a Servicios para Miembros de su plan y pida inscribirse. Puede inscribirse en cualquier momento del año."
    },
    "call": { "name": { "en": "Your plan's Member Services", "es": "Servicios para Miembros de su plan" }, "plan": true },
    "ask": {
      "en": [
        "Would the payment plan help me, with the drugs I take?",
        "How much would my monthly bill be?",
        "What happens if I miss a payment?",
        "Does it carry over to next year, or do I sign up again?"
      ],
      "es": [
        "¿Me ayudaría el plan de pagos con los medicamentos que tomo?",
        "¿Cuánto sería mi cuenta mensual?",
        "¿Qué pasa si no hago un pago?",
        "¿Sigue el próximo año o tengo que inscribirme de nuevo?"
      ]
    }
  },
  {
    "id": "ssbci",
    "show": "medicarePlan",
    "name": { "en": "Extra benefits for a chronic condition", "es": "Beneficios extra por una condición crónica" },
    "what": {
      "en": "Some Medicare Advantage plans give extra benefits, such as money for healthy food, help with utility bills, or pest control, only to members with certain long-term conditions. They are called special supplemental benefits for the chronically ill (SSBCI). You usually have to ask for them.",
      "es": "Algunos planes Medicare Advantage dan beneficios extra, como dinero para comida saludable, ayuda con las cuentas de luz o control de plagas, solo a miembros con ciertas condiciones de largo plazo. Se llaman beneficios suplementarios especiales para enfermos crónicos (SSBCI). Por lo general, usted tiene que pedirlos."
    },
    "who": {
      "en": "Members with conditions the plan lists, such as diabetes, heart failure, COPD or kidney disease. Each plan sets its own list and rules.",
      "es": "Miembros con las condiciones que el plan indica, como diabetes, insuficiencia cardíaca, EPOC o enfermedad de los riñones. Cada plan tiene su propia lista y reglas."
    },
    "how": {
      "en": "Call your plan's Member Services. The plan may need your doctor to confirm the condition.",
      "es": "Llame a Servicios para Miembros de su plan. Es posible que el plan necesite que su médico confirme la condición."
    },
    "call": { "name": { "en": "Your plan's Member Services", "es": "Servicios para Miembros de su plan" }, "plan": true },
    "ask": {
      "en": [
        "Does my plan offer any benefits for members with chronic conditions?",
        "Which conditions qualify, and do I have one on file?",
        "What does my doctor need to send you?",
        "Once I qualify, how do I use the benefit, and is there a card?"
      ],
      "es": [
        "¿Mi plan ofrece beneficios para miembros con condiciones crónicas?",
        "¿Qué condiciones califican y tienen alguna registrada para mí?",
        "¿Qué tiene que enviarles mi médico?",
        "Cuando califique, ¿cómo uso el beneficio y hay una tarjeta?"
      ]
    }
  },
  {
    "id": "care-coordinator",
    "show": "medicaid",
    "name": { "en": "Your own care coordinator", "es": "Su propio coordinador de atención" },
    "what": {
      "en": "Plans for people with Medicaid, and plans for people with both Medicare and Medicaid, have care coordinators or case managers. They can set up appointments, rides and equipment, and help with paperwork. Many members never ask for one.",
      "es": "Los planes para personas con Medicaid, y los planes para personas con Medicare y Medicaid, tienen coordinadores de atención o administradores de casos. Pueden hacer citas, pedir transporte y equipo, y ayudar con papeles. Muchos miembros nunca lo piden."
    },
    "who": { "en": "Members of the plan.", "es": "Los miembros del plan." },
    "how": {
      "en": "Call your plan's Member Services and ask for your care coordinator by name.",
      "es": "Llame a Servicios para Miembros de su plan y pida el nombre de su coordinador de atención."
    },
    "call": { "name": { "en": "Your plan's Member Services", "es": "Servicios para Miembros de su plan" }, "plan": true },
    "ask": {
      "en": [
        "Who is my care coordinator, and how do I reach them directly?",
        "Have I had my yearly health risk assessment?",
        "Is there a care plan for me, and can I get a copy?",
        "What else can you help me sign up for?"
      ],
      "es": [
        "¿Quién es mi coordinador de atención y cómo lo contacto directamente?",
        "¿Ya me hicieron la evaluación anual de riesgos de salud?",
        "¿Tengo un plan de atención y me pueden dar una copia?",
        "¿Para qué más me pueden ayudar a inscribirme?"
      ]
    }
  },
  {
    "id": "ltc",
    "show": "medicaid",
    "name": { "en": "Help at home instead of a nursing home", "es": "Ayuda en el hogar en vez de un asilo" },
    "what": {
      "en": "Florida Medicaid's Long-Term Care program can pay for help with bathing, dressing, meals, home changes and adult day care, so you can stay at home. There is often a waiting list, so it pays to get screened early.",
      "es": "El programa de Cuidado a Largo Plazo de Medicaid de la Florida puede pagar ayuda para bañarse, vestirse, comidas, cambios en la casa y centros de día para adultos, para que usted pueda quedarse en su casa. Muchas veces hay lista de espera, así que conviene hacerse la evaluación temprano."
    },
    "who": {
      "en": "Adults 65 and older, or 18 and older with a disability, who need nursing-home level care and qualify for Medicaid.",
      "es": "Adultos de 65 años o más, o de 18 años o más con una discapacidad, que necesitan el nivel de cuidado de un asilo y califican para Medicaid."
    },
    "how": {
      "en": "Call the Elder Helpline. It connects you to your local Aging and Disability Resource Center for a phone screening.",
      "es": "Llame a la Línea de Ayuda para Personas Mayores. Lo conecta con su Centro de Recursos para Personas Mayores y con Discapacidades para una evaluación por teléfono."
    },
    "call": { "name": { "en": "Florida Elder Helpline", "es": "Línea de Ayuda para Personas Mayores de la Florida" }, "phone": "1-800-963-5337", "url": "https://ahca.myflorida.com/medicaid/statewide-medicaid-managed-care/long-term-care-program/statewide-medicaid-managed-care-long-term-care-program-screening.html" },
    "ask": {
      "en": [
        "Can you screen me for the Long-Term Care program today?",
        "Where am I on the waiting list, and what moves people up?",
        "How often do I need to update my screening?",
        "While I wait, what other help at home is there?"
      ],
      "es": [
        "¿Me pueden hacer la evaluación para el programa de Cuidado a Largo Plazo hoy?",
        "¿En qué lugar estoy en la lista de espera y qué hace que alguien suba?",
        "¿Cada cuánto tengo que actualizar la evaluación?",
        "Mientras espero, ¿qué otra ayuda en el hogar hay?"
      ]
    }
  },
  {
    "id": "snap",
    "show": "all",
    "name": { "en": "Food help (SNAP)", "es": "Ayuda con la comida (SNAP)" },
    "what": {
      "en": "Money each month on a card for groceries. Older adults can deduct medical costs over $35 a month, which helps many people qualify.",
      "es": "Dinero cada mes en una tarjeta para comprar comida. Las personas mayores pueden descontar gastos médicos de más de $35 al mes, lo que ayuda a que muchas califiquen."
    },
    "who": {
      "en": "People with limited income. The rules are easier for people 60 and older or with a disability.",
      "es": "Personas con ingresos limitados. Las reglas son más fáciles para personas de 60 años o más o con una discapacidad."
    },
    "how": {
      "en": "In Florida, apply with ACCESS Florida, online or by phone.",
      "es": "En la Florida, solicítela con ACCESS Florida, en línea o por teléfono."
    },
    "call": { "name": { "en": "ACCESS Florida", "es": "ACCESS Florida" }, "phone": "1-866-762-2237", "url": "https://www.myflfamilies.com/services/public-assistance" },
    "ask": {
      "en": [
        "Can you count my medical costs, like premiums and copays, as a deduction?",
        "Is there a simpler application for people 60 and older?",
        "What papers do I need?"
      ],
      "es": [
        "¿Pueden contar mis gastos médicos, como primas y copagos, como descuento?",
        "¿Hay una solicitud más sencilla para personas de 60 años o más?",
        "¿Qué papeles necesito?"
      ]
    }
  }
];

/* Free, unbiased help for anything on this list. */
window.COUNSELING = {
  "name": { "en": "SHINE, Florida's free Medicare counseling", "es": "SHINE, la asesoría gratuita de Medicare en la Florida" },
  "body": {
    "en": "Not sure where to start? A trained SHINE volunteer can go through this list with you for free, help you apply, and doesn't sell plans.",
    "es": "¿No sabe por dónde empezar? Un voluntario capacitado de SHINE puede revisar esta lista con usted gratis, ayudarle a solicitar, y no vende planes."
  },
  "phone": "1-800-963-5337",
  "url": "https://www.floridashine.org"
};
