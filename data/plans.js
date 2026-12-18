/* Sample data. Everything here is fictional and written for this demo.
   None of these are real plans, prices or phone numbers.

   TOPICS: the questions people ask, with the keywords that match them.
   PLANS:  three made-up plans. "has" says who the plan is for (medicare,
           medicaid, or both). Each plan has its own document pages and its own
           answer to each topic. Every answer cites one paragraph (cite.para)
           so the page can show where it came from.
   AREAS:  the parts of the body on the "What do you need care for?" step.
           Each area lists services, and each service points at a topic.
           Areas marked "detailed" have their own services. The rest share a
           general list for now.
   NEEDS:  needs that have no body part. Each points at a topic. */
window.TOPICS = [
  {
    "id": "have",
    "kw": [
      "what do i have",
      "what coverage",
      "my coverage",
      "which plan",
      "part a",
      "part b",
      "part d",
      "both medicare",
      "que tengo",
      "que cobertura",
      "mi cobertura",
      "cual plan"
    ],
    "q": {
      "en": "What coverage do I have?",
      "es": "¿Qué cobertura tengo?"
    }
  },
  {
    "id": "doctor",
    "kw": [
      "doctor",
      "visit",
      "copay",
      "primary",
      "specialist",
      "office",
      "medico",
      "doctora",
      "visita",
      "copago",
      "especialista",
      "consulta"
    ],
    "q": {
      "en": "What do I pay to see a doctor?",
      "es": "¿Cuánto pago por ver al médico?"
    }
  },
  {
    "id": "referral",
    "kw": [
      "referral",
      "refer",
      "need permission",
      "specialist without",
      "referido",
      "referencia",
      "permiso",
      "autorizacion"
    ],
    "q": {
      "en": "Do I need a referral for a specialist?",
      "es": "¿Necesito un referido para ver a un especialista?"
    }
  },
  {
    "id": "er",
    "kw": [
      "emergency",
      "er",
      "emergency room",
      "hospital",
      "ambulance",
      "emergencia",
      "sala de emergencias",
      "urgencias",
      "hospital"
    ],
    "q": {
      "en": "What if I go to the emergency room?",
      "es": "¿Y si voy a la sala de emergencias?"
    }
  },
  {
    "id": "dental",
    "kw": [
      "dental",
      "dentist",
      "teeth",
      "tooth",
      "denture",
      "dentures",
      "cleaning",
      "filling",
      "crown",
      "dentista",
      "dientes",
      "muela",
      "dentadura",
      "limpieza",
      "corona"
    ],
    "q": {
      "en": "Does my plan cover the dentist?",
      "es": "¿Mi plan cubre al dentista?"
    }
  },
  {
    "id": "vision",
    "kw": [
      "glasses",
      "eyeglasses",
      "vision",
      "eye",
      "eyes",
      "contacts",
      "lenses",
      "lentes",
      "anteojos",
      "gafas",
      "vista",
      "ojos",
      "espejuelos"
    ],
    "q": {
      "en": "Can I get eyeglasses?",
      "es": "¿Puedo obtener lentes?"
    }
  },
  {
    "id": "cataract",
    "kw": [
      "cataract",
      "cataracts",
      "cataract surgery",
      "eye surgery",
      "surgery on my eye",
      "catarata",
      "cataratas",
      "cirugia de cataratas",
      "cirugia de ojos",
      "cirugia de los ojos",
      "operacion de cataratas"
    ],
    "q": {
      "en": "Is cataract surgery covered?",
      "es": "¿Está cubierta la cirugía de cataratas?"
    }
  },
  {
    "id": "glaucoma",
    "kw": [
      "glaucoma",
      "eye disease",
      "eye pressure",
      "enfermedad de los ojos",
      "presion en los ojos",
      "presion del ojo"
    ],
    "q": {
      "en": "Is glaucoma care covered?",
      "es": "¿Está cubierta la atención del glaucoma?"
    }
  },
  {
    "id": "hearing",
    "kw": [
      "hearing",
      "hearing aid",
      "hearing aids",
      "ear",
      "ears",
      "audifono",
      "audifonos",
      "oido",
      "oidos",
      "audicion"
    ],
    "q": {
      "en": "Are hearing aids covered?",
      "es": "¿Están cubiertos los audífonos?"
    }
  },
  {
    "id": "rides",
    "kw": [
      "ride",
      "rides",
      "transportation",
      "transport",
      "trip",
      "drive",
      "car",
      "taxi",
      "transporte",
      "viaje",
      "viajes",
      "llevar",
      "traslado"
    ],
    "q": {
      "en": "Can I get a ride to my appointments?",
      "es": "¿Me pueden llevar a mis citas?"
    }
  },
  {
    "id": "otc",
    "kw": [
      "otc",
      "over the counter",
      "allowance",
      "vitamins",
      "pharmacy items",
      "card",
      "venta libre",
      "sin receta",
      "vitaminas",
      "tarjeta",
      "beneficio"
    ],
    "q": {
      "en": "Do I get money for over-the-counter items?",
      "es": "¿Recibo dinero para productos sin receta?"
    }
  },
  {
    "id": "drugs",
    "kw": [
      "drug",
      "drugs",
      "prescription",
      "prescriptions",
      "medicine",
      "medication",
      "pills",
      "pharmacy",
      "generic",
      "receta",
      "recetas",
      "medicina",
      "medicamento",
      "medicamentos",
      "pastillas",
      "farmacia",
      "generico"
    ],
    "q": {
      "en": "What do I pay for prescriptions?",
      "es": "¿Cuánto pago por mis recetas?"
    }
  },
  {
    "id": "notcovered",
    "kw": [
      "not covered",
      "does not cover",
      "doesn't cover",
      "excluded",
      "exclusions",
      "nursing home",
      "cosmetic",
      "out of network",
      "no cubre",
      "no cubierto",
      "no esta cubierto",
      "asilo",
      "hogar de ancianos",
      "cosmetica",
      "fuera de la red"
    ],
    "q": {
      "en": "What is not covered?",
      "es": "¿Qué no está cubierto?"
    }
  },
  {
    "id": "call",
    "kw": [
      "call",
      "phone",
      "number",
      "contact",
      "member services",
      "help",
      "speak",
      "interpreter",
      "llamar",
      "telefono",
      "numero",
      "contacto",
      "ayuda",
      "hablar",
      "interprete"
    ],
    "q": {
      "en": "Who do I call with a question?",
      "es": "¿A quién llamo si tengo una pregunta?"
    }
  }
];

window.PLANS = [
  {
    "id": "dual",
    "has": [
      "medicare",
      "medicaid"
    ],
    "name": "Demo Health Dual Plus (HMO D-SNP)",
    "kind": {
      "en": "Plan for people with both Medicare and Medicaid",
      "es": "Plan para personas con Medicare y Medicaid"
    },
    "docTitle": "Evidence of Coverage 2027",
    "phone": "1-800-555-0100",
    "pages": [
      {
        "page": 2,
        "section": "Contact",
        "title": "How to reach Member Services",
        "paras": [
          {
            "id": "p2a",
            "text": "Member Services is available at 1-800-555-0100 (TTY 711), 8 a.m. to 8 p.m. local time, seven days a week. Calls to this number are free. Interpreter services are available at no cost to you."
          }
        ]
      },
      {
        "page": 4,
        "section": "1.1",
        "title": "You are enrolled in Demo Health Dual Plus",
        "paras": [
          {
            "id": "p4a",
            "text": "You are covered by both Medicare and Medicaid. You have chosen to get your Medicare health care and your prescription drug coverage through our plan, Demo Health Dual Plus (HMO D-SNP). Our plan covers all Part A (hospital) and Part B (medical) services, and includes Part D prescription drug coverage."
          },
          {
            "id": "p4b",
            "text": "Because you also receive assistance from your state Medicaid program, Medicaid pays your Part B premium and covers Medicare cost sharing for covered services. You keep your Medicaid coverage while you are a member of our plan."
          }
        ]
      },
      {
        "page": 12,
        "section": "2.3",
        "title": "Your primary care provider and referrals",
        "paras": [
          {
            "id": "p12a",
            "text": "You must choose a network primary care provider (PCP). In most situations your PCP must give you a referral before you see a network specialist. Referrals are not required for emergency care, urgently needed services, routine women's health care, or flu shots."
          }
        ]
      },
      {
        "page": 47,
        "section": "4.1",
        "title": "Medical Benefits Chart: office visits",
        "paras": [
          {
            "id": "p47a",
            "text": "Primary care provider visits: $0 copayment per visit. Specialist visits: $0 copayment per visit when you have a referral from your PCP."
          }
        ]
      },
      {
        "page": 48,
        "section": "4.1",
        "title": "Medical Benefits Chart: outpatient surgery",
        "paras": [
          {
            "id": "p48a",
            "text": "Outpatient surgery, including services provided at hospital outpatient facilities and ambulatory surgical centers: $0 copayment. Prior authorization is required."
          },
          {
            "id": "p48b",
            "text": "Cataract surgery is covered when medically necessary and includes a standard intraocular lens. Upgraded (premium) lenses are not covered. One pair of eyeglasses or contact lenses is covered after each cataract surgery."
          }
        ]
      },
      {
        "page": 49,
        "section": "4.1",
        "title": "Medical Benefits Chart: emergency care",
        "paras": [
          {
            "id": "p49a",
            "text": "Emergency care: $0 copayment for each emergency room visit. You do not need a referral or prior authorization. Emergency care is covered in or out of the plan's network anywhere in the United States."
          }
        ]
      },
      {
        "page": 53,
        "section": "4.2",
        "title": "Dental services",
        "paras": [
          {
            "id": "p53a",
            "text": "Preventive dental: $0 copayment for two oral exams, two cleanings, and one set of X-rays per calendar year. Comprehensive dental (fillings, extractions, dentures, crowns): the plan pays up to $2,000 per calendar year. You are responsible for any amount above the $2,000 limit."
          }
        ]
      },
      {
        "page": 55,
        "section": "4.2",
        "title": "Vision services",
        "paras": [
          {
            "id": "p55a",
            "text": "Routine eye exam: $0 copayment, one per calendar year. Eyewear: the plan pays up to $250 per calendar year toward eyeglasses (frames and lenses) or contact lenses from a network provider."
          },
          {
            "id": "p55b",
            "text": "Medicare-covered eye care: $0 copayment for exams to diagnose and treat diseases and conditions of the eye, including glaucoma. A glaucoma screening is covered once per year for members at high risk. A referral from your PCP is required."
          }
        ]
      },
      {
        "page": 56,
        "section": "4.2",
        "title": "Hearing services",
        "paras": [
          {
            "id": "p56a",
            "text": "Routine hearing exam: $0 copayment, one per calendar year. Hearing aids: the plan pays up to $1,000 per ear every two calendar years for hearing aids purchased through the plan's hearing vendor."
          }
        ]
      },
      {
        "page": 58,
        "section": "4.3",
        "title": "Transportation",
        "paras": [
          {
            "id": "p58a",
            "text": "Non-emergency transportation: $0 copayment for up to 48 one-way trips per calendar year to plan-approved health care locations. Trips must be scheduled at least 48 hours in advance by calling Member Services."
          }
        ]
      },
      {
        "page": 59,
        "section": "4.3",
        "title": "Over-the-counter items",
        "paras": [
          {
            "id": "p59a",
            "text": "Over-the-counter (OTC) allowance: $75 every three months for covered health items from the plan catalog. Unused amounts do not carry over to the next three-month period."
          }
        ]
      },
      {
        "page": 71,
        "section": "6.2",
        "title": "What you pay for your Part D drugs",
        "paras": [
          {
            "id": "p71a",
            "text": "For a one-month supply at a network pharmacy you pay: Tier 1 (preferred generic) $0; Tier 2 (generic) $0; Tier 3 (preferred brand) $5; Tier 4 (non-preferred drug) $12. The drug must be on the plan's List of Covered Drugs (Formulary)."
          }
        ]
      },
      {
        "page": 88,
        "section": "7.1",
        "title": "Services we do not cover",
        "paras": [
          {
            "id": "p88a",
            "text": "The plan does not cover: cosmetic surgery or procedures, unless needed because of an accidental injury; care from providers outside the network without plan authorization, except emergency and urgently needed care; a private hospital room, unless medically necessary; and long-term custodial care in a nursing home. Custodial care may be covered by your Medicaid benefits. Contact your state Medicaid agency."
          }
        ]
      }
    ],
    "answers": {
      "have": {
        "cite": {
          "page": 4,
          "para": "p4a"
        },
        "a": {
          "en": "You have both Medicare and Medicaid. One plan, Demo Health Dual Plus, handles your hospital care (Part A), your doctor and medical care (Part B), and your prescriptions (Part D). Medicaid pays your Part B premium and picks up the Medicare costs you would otherwise owe.",
          "es": "Usted tiene Medicare y Medicaid. Un solo plan, Demo Health Dual Plus, cubre su atención en el hospital (Parte A), sus médicos y servicios médicos (Parte B) y sus recetas (Parte D). Medicaid paga su prima de la Parte B y los costos de Medicare que de otro modo le tocarían a usted."
        },
        "pay": {
          "en": "$0 monthly premium",
          "es": "$0 de prima mensual"
        }
      },
      "doctor": {
        "cite": {
          "page": 47,
          "para": "p47a"
        },
        "a": {
          "en": "Nothing for your regular doctor. Nothing for a specialist either, as long as your regular doctor sent you there with a referral.",
          "es": "Nada por su médico de cabecera. Tampoco paga por un especialista, siempre que su médico de cabecera le haya dado un referido."
        },
        "pay": {
          "en": "$0 per visit",
          "es": "$0 por visita"
        }
      },
      "referral": {
        "cite": {
          "page": 12,
          "para": "p12a"
        },
        "a": {
          "en": "Yes, in most cases. Ask your regular doctor for the referral first. You do not need one for an emergency, urgent care, routine women's health care, or a flu shot.",
          "es": "Sí, en la mayoría de los casos. Pida primero el referido a su médico de cabecera. No lo necesita para una emergencia, atención de urgencia, atención de rutina de salud de la mujer ni la vacuna contra la gripe."
        },
        "pay": {
          "en": "Referral required",
          "es": "Se requiere referido"
        }
      },
      "er": {
        "cite": {
          "page": 49,
          "para": "p49a"
        },
        "a": {
          "en": "You pay nothing, and you do not need permission first. This is true at any emergency room in the United States, even one outside your plan's network.",
          "es": "No paga nada y no necesita permiso previo. Esto aplica en cualquier sala de emergencias de los Estados Unidos, aunque esté fuera de la red de su plan."
        },
        "pay": {
          "en": "$0 per visit",
          "es": "$0 por visita"
        }
      },
      "dental": {
        "cite": {
          "page": 53,
          "para": "p53a"
        },
        "a": {
          "en": "Yes. Two checkups, two cleanings and one set of X-rays a year cost you nothing. For bigger work like fillings, extractions, dentures or crowns, the plan pays up to $2,000 a year. You pay anything above that.",
          "es": "Sí. Dos exámenes, dos limpiezas y un juego de radiografías al año no le cuestan nada. Para trabajos mayores como empastes, extracciones, dentaduras o coronas, el plan paga hasta $2,000 al año. Usted paga lo que pase de esa cantidad."
        },
        "pay": {
          "en": "$0 preventive, then up to $2,000 a year covered",
          "es": "$0 en prevención, luego hasta $2,000 al año cubiertos"
        }
      },
      "vision": {
        "cite": {
          "page": 55,
          "para": "p55a"
        },
        "a": {
          "en": "Yes. One eye exam a year is free, and the plan gives you up to $250 a year toward glasses or contact lenses. You must buy them from a provider in the plan's network.",
          "es": "Sí. Un examen de la vista al año es gratis, y el plan le da hasta $250 al año para lentes o lentes de contacto. Debe comprarlos con un proveedor de la red del plan."
        },
        "pay": {
          "en": "$0 exam, $250 a year toward eyewear",
          "es": "$0 el examen, $250 al año para lentes"
        }
      },
      "hearing": {
        "cite": {
          "page": 56,
          "para": "p56a"
        },
        "a": {
          "en": "Partly. A hearing exam once a year is free. The plan pays up to $1,000 per ear every two years for hearing aids, and you have to buy them through the plan's hearing vendor.",
          "es": "En parte. Un examen de audición al año es gratis. El plan paga hasta $1,000 por oído cada dos años para audífonos, y debe comprarlos con el proveedor de audición del plan."
        },
        "pay": {
          "en": "Up to $1,000 per ear every two years",
          "es": "Hasta $1,000 por oído cada dos años"
        }
      },
      "rides": {
        "cite": {
          "page": 58,
          "para": "p58a"
        },
        "a": {
          "en": "Yes. You get 48 one-way rides a year at no cost, which is 24 round trips. Call Member Services at least two days before the appointment to book one.",
          "es": "Sí. Tiene 48 viajes de ida al año sin costo, es decir, 24 viajes de ida y vuelta. Llame a Servicios para Miembros al menos dos días antes de la cita para reservar."
        },
        "pay": {
          "en": "$0 for 48 one-way trips a year",
          "es": "$0 por 48 viajes de ida al año"
        }
      },
      "otc": {
        "cite": {
          "page": 59,
          "para": "p59a"
        },
        "a": {
          "en": "Yes. You get $75 every three months to spend on health items from the plan's catalog. Use it before the three months end, because leftover money does not roll over.",
          "es": "Sí. Recibe $75 cada tres meses para productos de salud del catálogo del plan. Úselo antes de que terminen los tres meses, porque el dinero que sobra no se acumula."
        },
        "pay": {
          "en": "$75 every three months",
          "es": "$75 cada tres meses"
        }
      },
      "drugs": {
        "cite": {
          "page": 71,
          "para": "p71a"
        },
        "a": {
          "en": "Generic drugs cost you nothing. Brand-name drugs cost $5 or $12 for a one-month supply, depending on the drug. The drug has to be on the plan's covered list, and you have to use a pharmacy in the network.",
          "es": "Los medicamentos genéricos no le cuestan nada. Los de marca cuestan $5 o $12 por un suministro de un mes, según el medicamento. El medicamento debe estar en la lista cubierta del plan y debe usar una farmacia de la red."
        },
        "pay": {
          "en": "$0 generic, $5 or $12 brand",
          "es": "$0 genéricos, $5 o $12 de marca"
        }
      },
      "notcovered": {
        "cite": {
          "page": 88,
          "para": "p88a"
        },
        "a": {
          "en": "Four main things: cosmetic surgery, doctors outside the network that the plan has not approved (emergencies and urgent care are the exception), a private hospital room you do not medically need, and long-term nursing home care. For nursing home care, ask your state Medicaid office, because Medicaid may cover it even though this plan does not.",
          "es": "Cuatro cosas principales: cirugía cosmética, médicos fuera de la red que el plan no haya aprobado (las emergencias y la atención de urgencia son la excepción), una habitación privada de hospital que no necesite por razones médicas, y el cuidado a largo plazo en un hogar de ancianos. Para el hogar de ancianos, pregunte en la oficina de Medicaid de su estado, porque Medicaid puede cubrirlo aunque este plan no lo haga."
        },
        "pay": {
          "en": "You pay the full cost",
          "es": "Usted paga el costo total"
        }
      },
      "call": {
        "cite": {
          "page": 2,
          "para": "p2a"
        },
        "a": {
          "en": "Call Member Services at 1-800-555-0100, any day from 8 in the morning to 8 at night. The call is free, and you can ask for an interpreter at no cost.",
          "es": "Llame a Servicios para Miembros al 1-800-555-0100, cualquier día de 8 de la mañana a 8 de la noche. La llamada es gratis y puede pedir un intérprete sin costo."
        },
        "pay": {
          "en": "Free call",
          "es": "Llamada gratis"
        }
      },
      "cataract": {
        "cite": {
          "page": 48,
          "para": "p48b"
        },
        "a": {
          "en": "Yes, when your doctor says you medically need it. The plan pays for the surgery and a standard lens, and you pay nothing. The plan has to approve the surgery first, and your doctor's office asks for that approval. Premium lenses are not covered. After the surgery, the plan covers one pair of glasses or contact lenses.",
          "es": "Sí, cuando su médico dice que la necesita por razones médicas. El plan paga la cirugía y un lente estándar, y usted no paga nada. El plan debe aprobar la cirugía primero, y el consultorio de su médico pide esa aprobación. Los lentes premium no están cubiertos. Después de la cirugía, el plan cubre un par de lentes o lentes de contacto."
        },
        "pay": {
          "en": "$0 with approval from the plan",
          "es": "$0 con aprobación del plan"
        }
      },
      "glaucoma": {
        "cite": {
          "page": 55,
          "para": "p55b"
        },
        "a": {
          "en": "Yes. Visits to check for and treat glaucoma cost you nothing. If you are at high risk, a glaucoma screening is covered once a year. You need a referral from your regular doctor.",
          "es": "Sí. Las visitas para detectar y tratar el glaucoma no le cuestan nada. Si usted tiene alto riesgo, una prueba de glaucoma está cubierta una vez al año. Necesita un referido de su médico de cabecera."
        },
        "pay": {
          "en": "$0 per visit, with a referral",
          "es": "$0 por visita, con referido"
        }
      }
    }
  },
  {
    "id": "advantage",
    "has": [
      "medicare"
    ],
    "name": "Demo Health Advantage (HMO)",
    "kind": {
      "en": "Medicare Advantage plan",
      "es": "Plan Medicare Advantage"
    },
    "docTitle": "Evidence of Coverage 2027",
    "phone": "1-800-555-0144",
    "pages": [
      {
        "page": 2,
        "section": "Contact",
        "title": "How to reach Member Services",
        "paras": [
          {
            "id": "b2a",
            "text": "Member Services is available at 1-800-555-0144 (TTY 711), 8 a.m. to 8 p.m. local time, seven days a week from October through March, and Monday through Friday from April through September. Calls to this number are free. Interpreter services are available at no cost to you."
          }
        ]
      },
      {
        "page": 4,
        "section": "1.1",
        "title": "You are enrolled in Demo Health Advantage",
        "paras": [
          {
            "id": "b4a",
            "text": "You are covered by Medicare, and you have chosen to get your Medicare health care and your prescription drug coverage through our plan, Demo Health Advantage (HMO). Our plan covers all Part A (hospital) and Part B (medical) services, and includes Part D prescription drug coverage."
          },
          {
            "id": "b4b",
            "text": "The monthly premium for our plan is $0. You must continue to pay your Medicare Part B premium unless it is paid for you by Medicaid or another third party."
          }
        ]
      },
      {
        "page": 12,
        "section": "2.3",
        "title": "Your primary care provider and referrals",
        "paras": [
          {
            "id": "b12a",
            "text": "You must choose a network primary care provider (PCP). In most situations your PCP must give you a referral before you see a network specialist. Referrals are not required for emergency care, urgently needed services, routine women's health care, or flu shots."
          }
        ]
      },
      {
        "page": 47,
        "section": "4.1",
        "title": "Medical Benefits Chart: office visits",
        "paras": [
          {
            "id": "b47a",
            "text": "Primary care provider visits: $0 copayment per visit. Specialist visits: $35 copayment per visit. A referral from your PCP is required for specialist visits."
          }
        ]
      },
      {
        "page": 48,
        "section": "4.1",
        "title": "Medical Benefits Chart: outpatient surgery",
        "paras": [
          {
            "id": "b48a",
            "text": "Outpatient surgery: $195 copayment at an ambulatory surgical center, or $295 copayment at a hospital outpatient facility. Prior authorization is required."
          },
          {
            "id": "b48b",
            "text": "Cataract surgery is covered when medically necessary and includes a standard intraocular lens. Upgraded (premium) lenses are not covered. One pair of eyeglasses or contact lenses is covered after each cataract surgery."
          }
        ]
      },
      {
        "page": 49,
        "section": "4.1",
        "title": "Medical Benefits Chart: emergency care",
        "paras": [
          {
            "id": "b49a",
            "text": "Emergency care: $125 copayment for each emergency room visit. The copayment is waived if you are admitted to the hospital within 3 days for the same condition. You do not need a referral or prior authorization. Emergency care is covered in or out of the plan's network anywhere in the United States."
          }
        ]
      },
      {
        "page": 53,
        "section": "4.2",
        "title": "Dental services",
        "paras": [
          {
            "id": "b53a",
            "text": "Preventive dental: $0 copayment for two oral exams and two cleanings per calendar year. Comprehensive dental (fillings, extractions, dentures, crowns): you pay 50% of the cost. The plan pays up to $1,000 per calendar year for comprehensive dental services."
          }
        ]
      },
      {
        "page": 55,
        "section": "4.2",
        "title": "Vision services",
        "paras": [
          {
            "id": "b55a",
            "text": "Routine eye exam: $0 copayment, one per calendar year. Eyewear: the plan pays up to $150 per calendar year toward eyeglasses (frames and lenses) or contact lenses from a network provider."
          },
          {
            "id": "b55b",
            "text": "Medicare-covered eye care: $35 copayment for exams to diagnose and treat diseases and conditions of the eye, including glaucoma. A glaucoma screening is covered once per year at a $0 copayment for members at high risk. A referral from your PCP is required."
          }
        ]
      },
      {
        "page": 56,
        "section": "4.2",
        "title": "Hearing services",
        "paras": [
          {
            "id": "b56a",
            "text": "Routine hearing exam: $0 copayment, one per calendar year. Hearing aids: $699 copayment per aid for standard models or $999 copayment per aid for advanced models, limited to two hearing aids per calendar year, purchased through the plan's hearing vendor."
          }
        ]
      },
      {
        "page": 58,
        "section": "4.3",
        "title": "Transportation",
        "paras": [
          {
            "id": "b58a",
            "text": "Routine (non-emergency) transportation to medical appointments is not covered. Emergency ambulance services are covered with a $250 copayment for each one-way trip."
          }
        ]
      },
      {
        "page": 59,
        "section": "4.3",
        "title": "Over-the-counter items",
        "paras": [
          {
            "id": "b59a",
            "text": "Over-the-counter (OTC) allowance: $40 every three months for covered health items from the plan catalog. Unused amounts do not carry over to the next three-month period."
          }
        ]
      },
      {
        "page": 71,
        "section": "6.2",
        "title": "What you pay for your Part D drugs",
        "paras": [
          {
            "id": "b71a",
            "text": "There is no deductible. For a one-month supply at a network pharmacy you pay: Tier 1 (preferred generic) $0; Tier 2 (generic) $10; Tier 3 (preferred brand) $47; Tier 4 (non-preferred drug) $100. The drug must be on the plan's List of Covered Drugs (Formulary)."
          }
        ]
      },
      {
        "page": 88,
        "section": "7.1",
        "title": "Services we do not cover",
        "paras": [
          {
            "id": "b88a",
            "text": "The plan does not cover: cosmetic surgery or procedures, unless needed because of an accidental injury; care from providers outside the network without plan authorization, except emergency and urgently needed care; a private hospital room, unless medically necessary; routine transportation; and long-term custodial care in a nursing home."
          }
        ]
      }
    ],
    "answers": {
      "have": {
        "cite": {
          "page": 4,
          "para": "b4a"
        },
        "a": {
          "en": "You have Medicare, and you get it through one plan: Demo Health Advantage. It handles your hospital care (Part A), your doctor and medical care (Part B), and your prescriptions (Part D). The plan itself has no monthly charge, but you still pay your Medicare Part B premium.",
          "es": "Usted tiene Medicare y lo recibe por medio de un solo plan: Demo Health Advantage. Cubre su atención en el hospital (Parte A), sus médicos y servicios médicos (Parte B) y sus recetas (Parte D). El plan no tiene cargo mensual, pero usted sigue pagando su prima de la Parte B de Medicare."
        },
        "pay": {
          "en": "$0 for the plan, plus your Part B premium",
          "es": "$0 por el plan, más su prima de la Parte B"
        }
      },
      "doctor": {
        "cite": {
          "page": 47,
          "para": "b47a"
        },
        "a": {
          "en": "Nothing for your regular doctor. A specialist costs $35 each visit, and your regular doctor has to send you there with a referral first.",
          "es": "Nada por su médico de cabecera. Un especialista cuesta $35 por visita, y su médico de cabecera debe darle primero un referido."
        },
        "pay": {
          "en": "$0 regular doctor, $35 specialist",
          "es": "$0 médico de cabecera, $35 especialista"
        }
      },
      "referral": {
        "cite": {
          "page": 12,
          "para": "b12a"
        },
        "a": {
          "en": "Yes, in most cases. Ask your regular doctor for the referral first. You do not need one for an emergency, urgent care, routine women's health care, or a flu shot.",
          "es": "Sí, en la mayoría de los casos. Pida primero el referido a su médico de cabecera. No lo necesita para una emergencia, atención de urgencia, atención de rutina de salud de la mujer ni la vacuna contra la gripe."
        },
        "pay": {
          "en": "Referral required",
          "es": "Se requiere referido"
        }
      },
      "er": {
        "cite": {
          "page": 49,
          "para": "b49a"
        },
        "a": {
          "en": "You pay $125 each time, and you do not need permission first. If the hospital admits you within 3 days for the same problem, you do not pay the $125. This is true at any emergency room in the United States.",
          "es": "Paga $125 cada vez y no necesita permiso previo. Si el hospital lo ingresa dentro de 3 días por el mismo problema, no paga los $125. Esto aplica en cualquier sala de emergencias de los Estados Unidos."
        },
        "pay": {
          "en": "$125 per visit, $0 if you are admitted",
          "es": "$125 por visita, $0 si lo ingresan"
        }
      },
      "dental": {
        "cite": {
          "page": 53,
          "para": "b53a"
        },
        "a": {
          "en": "Partly. Two checkups and two cleanings a year cost you nothing. For bigger work like fillings, extractions, dentures or crowns, you pay half and the plan pays half, until the plan has paid $1,000 for the year. After that you pay all of it.",
          "es": "En parte. Dos exámenes y dos limpiezas al año no le cuestan nada. Para trabajos mayores como empastes, extracciones, dentaduras o coronas, usted paga la mitad y el plan paga la otra mitad, hasta que el plan haya pagado $1,000 en el año. Después usted paga todo."
        },
        "pay": {
          "en": "$0 preventive, then you pay half",
          "es": "$0 en prevención, luego usted paga la mitad"
        }
      },
      "vision": {
        "cite": {
          "page": 55,
          "para": "b55a"
        },
        "a": {
          "en": "Yes. One eye exam a year is free, and the plan gives you up to $150 a year toward glasses or contact lenses. You must buy them from a provider in the plan's network.",
          "es": "Sí. Un examen de la vista al año es gratis, y el plan le da hasta $150 al año para lentes o lentes de contacto. Debe comprarlos con un proveedor de la red del plan."
        },
        "pay": {
          "en": "$0 exam, $150 a year toward eyewear",
          "es": "$0 el examen, $150 al año para lentes"
        }
      },
      "hearing": {
        "cite": {
          "page": 56,
          "para": "b56a"
        },
        "a": {
          "en": "Partly. A hearing exam once a year is free. Hearing aids cost you $699 each for a standard model or $999 each for an advanced model, up to two a year, and you have to buy them through the plan's hearing vendor.",
          "es": "En parte. Un examen de audición al año es gratis. Los audífonos le cuestan $699 cada uno en modelo estándar o $999 cada uno en modelo avanzado, hasta dos al año, y debe comprarlos con el proveedor de audición del plan."
        },
        "pay": {
          "en": "$699 or $999 per hearing aid",
          "es": "$699 o $999 por audífono"
        }
      },
      "rides": {
        "cite": {
          "page": 58,
          "para": "b58a"
        },
        "a": {
          "en": "No. This plan does not pay for rides to regular appointments. It does cover an ambulance in an emergency, and that costs you $250 each way.",
          "es": "No. Este plan no paga viajes a citas regulares. Sí cubre la ambulancia en una emergencia, y eso le cuesta $250 por trayecto."
        },
        "pay": {
          "en": "Not covered. Ambulance $250 each way",
          "es": "No cubierto. Ambulancia $250 por trayecto"
        }
      },
      "otc": {
        "cite": {
          "page": 59,
          "para": "b59a"
        },
        "a": {
          "en": "Yes. You get $40 every three months to spend on health items from the plan's catalog. Use it before the three months end, because leftover money does not roll over.",
          "es": "Sí. Recibe $40 cada tres meses para productos de salud del catálogo del plan. Úselo antes de que terminen los tres meses, porque el dinero que sobra no se acumula."
        },
        "pay": {
          "en": "$40 every three months",
          "es": "$40 cada tres meses"
        }
      },
      "drugs": {
        "cite": {
          "page": 71,
          "para": "b71a"
        },
        "a": {
          "en": "It depends on the drug. For a one-month supply, the most common generics cost nothing, other generics cost $10, common brand-name drugs cost $47, and other drugs cost $100. There is no amount you have to spend first. The drug has to be on the plan's covered list.",
          "es": "Depende del medicamento. Por un suministro de un mes, los genéricos más comunes no cuestan nada, otros genéricos cuestan $10, los de marca comunes cuestan $47 y otros medicamentos cuestan $100. No hay una cantidad que deba gastar primero. El medicamento debe estar en la lista cubierta del plan."
        },
        "pay": {
          "en": "$0, $10, $47 or $100 a month",
          "es": "$0, $10, $47 o $100 al mes"
        }
      },
      "notcovered": {
        "cite": {
          "page": 88,
          "para": "b88a"
        },
        "a": {
          "en": "Five main things: cosmetic surgery, doctors outside the network that the plan has not approved (emergencies and urgent care are the exception), a private hospital room you do not medically need, rides to regular appointments, and long-term nursing home care.",
          "es": "Cinco cosas principales: cirugía cosmética, médicos fuera de la red que el plan no haya aprobado (las emergencias y la atención de urgencia son la excepción), una habitación privada de hospital que no necesite por razones médicas, viajes a citas regulares y el cuidado a largo plazo en un hogar de ancianos."
        },
        "pay": {
          "en": "You pay the full cost",
          "es": "Usted paga el costo total"
        }
      },
      "call": {
        "cite": {
          "page": 2,
          "para": "b2a"
        },
        "a": {
          "en": "Call Member Services at 1-800-555-0144 from 8 in the morning to 8 at night. From October through March they answer every day. From April through September they answer Monday through Friday. The call is free, and you can ask for an interpreter at no cost.",
          "es": "Llame a Servicios para Miembros al 1-800-555-0144 de 8 de la mañana a 8 de la noche. De octubre a marzo contestan todos los días. De abril a septiembre contestan de lunes a viernes. La llamada es gratis y puede pedir un intérprete sin costo."
        },
        "pay": {
          "en": "Free call",
          "es": "Llamada gratis"
        }
      },
      "cataract": {
        "cite": {
          "page": 48,
          "para": "b48a"
        },
        "a": {
          "en": "Yes, when your doctor says you medically need it. You pay $195 if it is done at a surgery center, or $295 if it is done at a hospital. That includes a standard lens. The plan has to approve the surgery first, and your doctor's office asks for that approval. Premium lenses are not covered. After the surgery, the plan covers one pair of glasses or contact lenses.",
          "es": "Sí, cuando su médico dice que la necesita por razones médicas. Usted paga $195 si se hace en un centro de cirugía, o $295 si se hace en un hospital. Eso incluye un lente estándar. El plan debe aprobar la cirugía primero, y el consultorio de su médico pide esa aprobación. Los lentes premium no están cubiertos. Después de la cirugía, el plan cubre un par de lentes o lentes de contacto."
        },
        "pay": {
          "en": "$195 at a surgery center, $295 at a hospital",
          "es": "$195 en un centro de cirugía, $295 en un hospital"
        }
      },
      "glaucoma": {
        "cite": {
          "page": 55,
          "para": "b55b"
        },
        "a": {
          "en": "Yes. A visit to check for or treat glaucoma costs $35. If you are at high risk, a glaucoma screening once a year costs nothing. You need a referral from your regular doctor.",
          "es": "Sí. Una visita para detectar o tratar el glaucoma cuesta $35. Si usted tiene alto riesgo, una prueba de glaucoma una vez al año no cuesta nada. Necesita un referido de su médico de cabecera."
        },
        "pay": {
          "en": "$35 per visit, $0 yearly screening if high risk",
          "es": "$35 por visita, $0 la prueba anual si tiene alto riesgo"
        }
      }
    }
  },
  {
    "id": "medicaid",
    "has": [
      "medicaid"
    ],
    "name": "Demo State Health Plan",
    "kind": {
      "en": "Medicaid managed care plan",
      "es": "Plan de atención administrada de Medicaid"
    },
    "docTitle": "Member Handbook 2027",
    "phone": "1-800-555-0177",
    "pages": [
      {
        "page": 1,
        "section": "Contact",
        "title": "How to reach Member Services",
        "paras": [
          {
            "id": "c1a",
            "text": "Member Services is available at 1-800-555-0177 (TTY 711), Monday through Friday, 8 a.m. to 7 p.m. The call is free. We can get you an interpreter in your language at no cost."
          }
        ]
      },
      {
        "page": 3,
        "section": "1",
        "title": "Welcome to Demo State Health Plan",
        "paras": [
          {
            "id": "c3a",
            "text": "Demo State Health Plan is a Medicaid managed care plan. You get your Medicaid health services through our plan. There is no monthly premium and there are no copayments for covered services."
          }
        ]
      },
      {
        "page": 9,
        "section": "3",
        "title": "Your primary care provider",
        "paras": [
          {
            "id": "c9a",
            "text": "You must choose a primary care provider (PCP) in our network. Your PCP will refer you to specialists when you need one. You do not need a referral for emergency care, urgent care, family planning services, or behavioral health visits."
          }
        ]
      },
      {
        "page": 14,
        "section": "5",
        "title": "Covered services: doctor visits",
        "paras": [
          {
            "id": "c14a",
            "text": "Visits to your PCP and to network specialists are covered at no cost to you. Specialist visits require a referral from your PCP."
          }
        ]
      },
      {
        "page": 15,
        "section": "5",
        "title": "Covered services: emergency care",
        "paras": [
          {
            "id": "c15a",
            "text": "Emergency services are covered at no cost to you at any hospital in the United States. You do not need prior approval for emergency services."
          }
        ]
      },
      {
        "page": 18,
        "section": "5",
        "title": "Covered services: dental (adults 21 and older)",
        "paras": [
          {
            "id": "c18a",
            "text": "Covered dental services for adults are: exams and cleanings twice per year, X-rays, fillings, extractions, and full or partial dentures once every five years. Crowns, bridges and implants are not covered for adults."
          }
        ]
      },
      {
        "page": 19,
        "section": "5",
        "title": "Covered services: vision",
        "paras": [
          {
            "id": "c19a",
            "text": "We cover one eye exam every year and one pair of eyeglasses every two years from a network provider. Contact lenses are covered only when medically necessary."
          },
          {
            "id": "c19b",
            "text": "Medically necessary eye surgery, including cataract surgery, is covered at no cost to you with prior approval from the plan. Treatment of eye diseases such as glaucoma is covered at no cost to you with a referral from your PCP."
          }
        ]
      },
      {
        "page": 20,
        "section": "5",
        "title": "Covered services: hearing",
        "paras": [
          {
            "id": "c20a",
            "text": "We cover hearing exams and one hearing aid per ear every three years. Hearing aids require prior approval from the plan."
          }
        ]
      },
      {
        "page": 22,
        "section": "5",
        "title": "Covered services: transportation",
        "paras": [
          {
            "id": "c22a",
            "text": "Rides to covered medical appointments are available at no cost to you. There is no yearly limit. Call Member Services at least three business days before your appointment to schedule a ride."
          }
        ]
      },
      {
        "page": 26,
        "section": "6",
        "title": "Pharmacy",
        "paras": [
          {
            "id": "c26a",
            "text": "Prescription drugs on the Preferred Drug List are covered at no cost to you at network pharmacies. Some drugs require prior approval."
          },
          {
            "id": "c26b",
            "text": "Over-the-counter drugs are covered only when your provider writes a prescription for them."
          }
        ]
      },
      {
        "page": 31,
        "section": "8",
        "title": "Services that are not covered",
        "paras": [
          {
            "id": "c31a",
            "text": "We do not cover: cosmetic surgery; experimental treatments; services you receive outside the state, except emergency services; and services that are not medically necessary."
          }
        ]
      }
    ],
    "answers": {
      "have": {
        "cite": {
          "page": 3,
          "para": "c3a"
        },
        "a": {
          "en": "You have Medicaid, and you get it through one plan: Demo State Health Plan. There is no monthly charge, and you pay nothing for the services the plan covers.",
          "es": "Usted tiene Medicaid y lo recibe por medio de un solo plan: Demo State Health Plan. No hay cargo mensual y no paga nada por los servicios que el plan cubre."
        },
        "pay": {
          "en": "$0 monthly premium",
          "es": "$0 de prima mensual"
        }
      },
      "doctor": {
        "cite": {
          "page": 14,
          "para": "c14a"
        },
        "a": {
          "en": "Nothing. Your regular doctor and specialists in the plan's network cost you nothing. For a specialist, your regular doctor has to give you a referral first.",
          "es": "Nada. Su médico de cabecera y los especialistas de la red del plan no le cuestan nada. Para un especialista, su médico de cabecera debe darle primero un referido."
        },
        "pay": {
          "en": "$0 per visit",
          "es": "$0 por visita"
        }
      },
      "referral": {
        "cite": {
          "page": 9,
          "para": "c9a"
        },
        "a": {
          "en": "Yes. Your regular doctor sends you to the specialist. You do not need a referral for an emergency, urgent care, family planning, or a mental health visit.",
          "es": "Sí. Su médico de cabecera lo envía al especialista. No necesita referido para una emergencia, atención de urgencia, planificación familiar ni una visita de salud mental."
        },
        "pay": {
          "en": "Referral required",
          "es": "Se requiere referido"
        }
      },
      "er": {
        "cite": {
          "page": 15,
          "para": "c15a"
        },
        "a": {
          "en": "You pay nothing, and you do not need permission first. This is true at any hospital in the United States.",
          "es": "No paga nada y no necesita permiso previo. Esto aplica en cualquier hospital de los Estados Unidos."
        },
        "pay": {
          "en": "$0 per visit",
          "es": "$0 por visita"
        }
      },
      "dental": {
        "cite": {
          "page": 18,
          "para": "c18a"
        },
        "a": {
          "en": "Yes, for most things. Two checkups and cleanings a year, X-rays, fillings, pulling a tooth, and dentures once every five years are all covered at no cost. Crowns, bridges and implants are not covered for adults.",
          "es": "Sí, para la mayoría de las cosas. Dos exámenes y limpiezas al año, radiografías, empastes, extracciones y dentaduras una vez cada cinco años están cubiertos sin costo. Las coronas, los puentes y los implantes no están cubiertos para adultos."
        },
        "pay": {
          "en": "$0 for covered dental work",
          "es": "$0 por el trabajo dental cubierto"
        }
      },
      "vision": {
        "cite": {
          "page": 19,
          "para": "c19a"
        },
        "a": {
          "en": "Yes. You get one eye exam every year and one pair of glasses every two years at no cost, from a provider in the plan's network. Contact lenses are covered only if you medically need them.",
          "es": "Sí. Tiene un examen de la vista cada año y un par de lentes cada dos años sin costo, con un proveedor de la red del plan. Los lentes de contacto se cubren solo si los necesita por razones médicas."
        },
        "pay": {
          "en": "$0 exam, one pair of glasses every two years",
          "es": "$0 el examen, un par de lentes cada dos años"
        }
      },
      "hearing": {
        "cite": {
          "page": 20,
          "para": "c20a"
        },
        "a": {
          "en": "Yes. The plan covers hearing exams and one hearing aid for each ear every three years. The plan has to approve the hearing aids before you get them.",
          "es": "Sí. El plan cubre exámenes de audición y un audífono para cada oído cada tres años. El plan debe aprobar los audífonos antes de que usted los reciba."
        },
        "pay": {
          "en": "$0 with approval from the plan",
          "es": "$0 con aprobación del plan"
        }
      },
      "rides": {
        "cite": {
          "page": 22,
          "para": "c22a"
        },
        "a": {
          "en": "Yes. Rides to covered medical appointments are free and there is no yearly limit. Call Member Services at least three business days before the appointment to book one.",
          "es": "Sí. Los viajes a citas médicas cubiertas son gratis y no hay límite anual. Llame a Servicios para Miembros al menos tres días hábiles antes de la cita para reservar."
        },
        "pay": {
          "en": "$0, no yearly limit",
          "es": "$0, sin límite anual"
        }
      },
      "otc": {
        "cite": {
          "page": 26,
          "para": "c26b"
        },
        "a": {
          "en": "No. This plan has no spending allowance for over-the-counter items. It covers an over-the-counter drug only when your doctor writes a prescription for it.",
          "es": "No. Este plan no da una cantidad para productos sin receta. Cubre un medicamento de venta libre solo cuando su médico le da una receta para ese medicamento."
        },
        "pay": {
          "en": "Covered only with a prescription",
          "es": "Cubierto solo con receta"
        }
      },
      "drugs": {
        "cite": {
          "page": 26,
          "para": "c26a"
        },
        "a": {
          "en": "Nothing, as long as the drug is on the plan's preferred list and you use a pharmacy in the network. Some drugs need the plan's approval before the pharmacy can fill them.",
          "es": "Nada, siempre que el medicamento esté en la lista preferida del plan y use una farmacia de la red. Algunos medicamentos necesitan la aprobación del plan antes de que la farmacia pueda surtirlos."
        },
        "pay": {
          "en": "$0 for drugs on the preferred list",
          "es": "$0 por medicamentos de la lista preferida"
        }
      },
      "notcovered": {
        "cite": {
          "page": 31,
          "para": "c31a"
        },
        "a": {
          "en": "Four main things: cosmetic surgery, experimental treatments, care you get in another state (emergencies are the exception), and services that are not medically necessary.",
          "es": "Cuatro cosas principales: cirugía cosmética, tratamientos experimentales, atención que reciba en otro estado (las emergencias son la excepción) y servicios que no sean médicamente necesarios."
        },
        "pay": {
          "en": "You pay the full cost",
          "es": "Usted paga el costo total"
        }
      },
      "call": {
        "cite": {
          "page": 1,
          "para": "c1a"
        },
        "a": {
          "en": "Call Member Services at 1-800-555-0177, Monday through Friday from 8 in the morning to 7 at night. The call is free, and they can get you an interpreter at no cost.",
          "es": "Llame a Servicios para Miembros al 1-800-555-0177, de lunes a viernes de 8 de la mañana a 7 de la noche. La llamada es gratis y le pueden conseguir un intérprete sin costo."
        },
        "pay": {
          "en": "Free call",
          "es": "Llamada gratis"
        }
      },
      "cataract": {
        "cite": {
          "page": 19,
          "para": "c19b"
        },
        "a": {
          "en": "Yes, when you medically need it. You pay nothing. The plan has to approve the surgery first, and your doctor's office asks for that approval.",
          "es": "Sí, cuando la necesita por razones médicas. Usted no paga nada. El plan debe aprobar la cirugía primero, y el consultorio de su médico pide esa aprobación."
        },
        "pay": {
          "en": "$0 with approval from the plan",
          "es": "$0 con aprobación del plan"
        }
      },
      "glaucoma": {
        "cite": {
          "page": 19,
          "para": "c19b"
        },
        "a": {
          "en": "Yes. Treatment for glaucoma costs you nothing. You need a referral from your regular doctor.",
          "es": "Sí. El tratamiento del glaucoma no le cuesta nada. Necesita un referido de su médico de cabecera."
        },
        "pay": {
          "en": "$0 with a referral",
          "es": "$0 con referido"
        }
      }
    }
  }
];

window.AREAS = [
  {
    "id": "eyes",
    "detailed": true,
    "label": {
      "en": "Eyes",
      "es": "Ojos"
    },
    "services": [
      {
        "label": {
          "en": "Eye exam",
          "es": "Examen de la vista"
        },
        "topic": "vision"
      },
      {
        "label": {
          "en": "Glasses or contact lenses",
          "es": "Lentes o lentes de contacto"
        },
        "topic": "vision"
      },
      {
        "label": {
          "en": "Cataract surgery",
          "es": "Cirugía de cataratas"
        },
        "topic": "cataract"
      },
      {
        "label": {
          "en": "Glaucoma care",
          "es": "Atención del glaucoma"
        },
        "topic": "glaucoma"
      }
    ]
  },
  {
    "id": "ears",
    "detailed": true,
    "label": {
      "en": "Ears",
      "es": "Oídos"
    },
    "services": [
      {
        "label": {
          "en": "Hearing exam",
          "es": "Examen de audición"
        },
        "topic": "hearing"
      },
      {
        "label": {
          "en": "Hearing aids",
          "es": "Audífonos"
        },
        "topic": "hearing"
      }
    ]
  },
  {
    "id": "mouth",
    "detailed": true,
    "label": {
      "en": "Mouth and teeth",
      "es": "Boca y dientes"
    },
    "services": [
      {
        "label": {
          "en": "Checkup and cleaning",
          "es": "Examen y limpieza"
        },
        "topic": "dental"
      },
      {
        "label": {
          "en": "Fillings, extractions, dentures or crowns",
          "es": "Empastes, extracciones, dentaduras o coronas"
        },
        "topic": "dental"
      }
    ]
  },
  {
    "id": "chest",
    "label": {
      "en": "Heart and lungs",
      "es": "Corazón y pulmones"
    },
    "services": [
      {
        "label": {
          "en": "See a doctor or specialist",
          "es": "Ver a un médico o especialista"
        },
        "topic": "doctor"
      },
      {
        "label": {
          "en": "Get a referral",
          "es": "Obtener un referido"
        },
        "topic": "referral"
      },
      {
        "label": {
          "en": "Go to the emergency room",
          "es": "Ir a la sala de emergencias"
        },
        "topic": "er"
      },
      {
        "label": {
          "en": "Prescriptions",
          "es": "Recetas"
        },
        "topic": "drugs"
      }
    ]
  },
  {
    "id": "stomach",
    "label": {
      "en": "Stomach",
      "es": "Estómago"
    },
    "services": [
      {
        "label": {
          "en": "See a doctor or specialist",
          "es": "Ver a un médico o especialista"
        },
        "topic": "doctor"
      },
      {
        "label": {
          "en": "Get a referral",
          "es": "Obtener un referido"
        },
        "topic": "referral"
      },
      {
        "label": {
          "en": "Go to the emergency room",
          "es": "Ir a la sala de emergencias"
        },
        "topic": "er"
      },
      {
        "label": {
          "en": "Prescriptions",
          "es": "Recetas"
        },
        "topic": "drugs"
      }
    ]
  },
  {
    "id": "back",
    "label": {
      "en": "Back and spine",
      "es": "Espalda y columna"
    },
    "services": [
      {
        "label": {
          "en": "See a doctor or specialist",
          "es": "Ver a un médico o especialista"
        },
        "topic": "doctor"
      },
      {
        "label": {
          "en": "Get a referral",
          "es": "Obtener un referido"
        },
        "topic": "referral"
      },
      {
        "label": {
          "en": "Go to the emergency room",
          "es": "Ir a la sala de emergencias"
        },
        "topic": "er"
      },
      {
        "label": {
          "en": "Prescriptions",
          "es": "Recetas"
        },
        "topic": "drugs"
      }
    ]
  },
  {
    "id": "joints",
    "label": {
      "en": "Hips and knees",
      "es": "Caderas y rodillas"
    },
    "services": [
      {
        "label": {
          "en": "See a doctor or specialist",
          "es": "Ver a un médico o especialista"
        },
        "topic": "doctor"
      },
      {
        "label": {
          "en": "Get a referral",
          "es": "Obtener un referido"
        },
        "topic": "referral"
      },
      {
        "label": {
          "en": "Go to the emergency room",
          "es": "Ir a la sala de emergencias"
        },
        "topic": "er"
      },
      {
        "label": {
          "en": "Prescriptions",
          "es": "Recetas"
        },
        "topic": "drugs"
      }
    ]
  },
  {
    "id": "feet",
    "label": {
      "en": "Feet",
      "es": "Pies"
    },
    "services": [
      {
        "label": {
          "en": "See a doctor or specialist",
          "es": "Ver a un médico o especialista"
        },
        "topic": "doctor"
      },
      {
        "label": {
          "en": "Get a referral",
          "es": "Obtener un referido"
        },
        "topic": "referral"
      },
      {
        "label": {
          "en": "Go to the emergency room",
          "es": "Ir a la sala de emergencias"
        },
        "topic": "er"
      },
      {
        "label": {
          "en": "Prescriptions",
          "es": "Recetas"
        },
        "topic": "drugs"
      }
    ]
  }
];

window.NEEDS = [
  {
    "label": {
      "en": "Prescriptions",
      "es": "Recetas"
    },
    "topic": "drugs"
  },
  {
    "label": {
      "en": "A ride to an appointment",
      "es": "Transporte a una cita"
    },
    "topic": "rides"
  },
  {
    "label": {
      "en": "Over-the-counter items",
      "es": "Productos sin receta"
    },
    "topic": "otc"
  },
  {
    "label": {
      "en": "The emergency room",
      "es": "La sala de emergencias"
    },
    "topic": "er"
  }
];
