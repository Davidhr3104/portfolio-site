export const PROBLEM_TYPES = [
  "Data Extraction",
  "Lead & Sales",
  "Knowledge & Search",
  "Ops & Sync",
] as const;

export type ProblemType = (typeof PROBLEM_TYPES)[number];

export type AutomationTool = "n8n" | "make" | "zapier";

export type LocalizedText = { en: string; es: string };

export type MediaItem = {
  type: "image" | "video";
  /** Filename under public/projects/ — same convention as the cover `image`. */
  src: string;
  alt: LocalizedText;
};

export type Project = {
  slug: string;
  /** Set on automation cases (n8n, Make, Zapier): they live in the Automations section, not the main grid. */
  tool?: AutomationTool;
  index: string;
  title: LocalizedText;
  description: LocalizedText;
  /** One line for the Helix showcase: what the desk does about the problem. */
  does?: LocalizedText;
  image: string;
  imageAlt: LocalizedText;
  tags: string[];
  problemTypes: ProblemType[];
  caseStudy: {
    problem: LocalizedText;
    approach: LocalizedText;
    result: LocalizedText;
  };
  /** Internal route to a live, interactive playground for this project, if one exists. */
  demoHref?: string;
  /**
   * Extra photos/video for the case study modal's carousel, shown after the cover image.
   * Optional — a project with only the cover `image` just shows that one, no arrows.
   */
  gallery?: MediaItem[];
};

export const projects: Project[] = [
  {
    slug: "helix-for-leads",
    index: "01",
    title: {
      en: "Helix for Leads",
      es: "Helix for Leads",
    },
    description: {
      en: "Helix for Leads is an AI assistant for sales teams. It doesn't just store names in a CRM — it looks at each new lead and decides if it's a real opportunity or a waste of time, scores it hot/warm/noise with a plain-language reason, and routes the best ones to the right rep automatically.",
      es: "Helix for Leads es un asistente de IA para equipos de ventas. No solo guarda nombres en un CRM — evalúa cada lead nuevo y decide si es una oportunidad real o una pérdida de tiempo, lo califica como caliente/tibio/ruido con una razón en lenguaje claro, y enruta los mejores automáticamente al vendedor correcto.",
    },
    does: {
      en: "Scores each new lead hot, warm or noise, and says why.",
      es: "Califica cada lead nuevo como caliente, tibio o ruido, y dice por qué.",
    },
    image: "helix-for-leads-banner.webp",
    imageAlt: {
      en: "Helix Leads artwork: 'Finds your hottest leads and drafts the follow-up.' with Score Leads, Draft Emails and You Approve, beside a lead list sorted into hot, warm and cold and a draft email with an Approve button (sample data)",
      es: "Arte de Helix Leads: 'Finds your hottest leads and drafts the follow-up.' con Score Leads, Draft Emails y You Approve, junto a una lista de leads separada en calientes, tibios y fríos y un correo borrador con un botón Approve (datos de ejemplo)",
    },
    tags: ["Claude API", "Next.js", "GoHighLevel"],
    problemTypes: ["Lead & Sales"],
    caseStudy: {
      problem: {
        en: "Sales reps were drowning in inbound leads with no way to tell a real opportunity from noise — every lead got the same manual research before a rep even knew if it was worth calling.",
        es: "Los representantes de ventas se ahogaban en leads entrantes sin forma de distinguir una oportunidad real del ruido — cada lead recibía la misma investigación manual antes de que el representante supiera si valía la pena llamarlo.",
      },
      approach: {
        en: "Every lead is scored and labeled hot, warm, or noise, with a short explanation of why — never a bare number. Helix pulls in context (industry, company size, budget) automatically, and when a competitor is mentioned it builds a simple battle card with talking points for the next call. Hot leads route to the right rep, sync to the CRM, and post to Slack without anyone touching a spreadsheet.",
        es: "Cada lead se califica y se etiqueta como caliente, tibio o ruido, con una breve explicación del porqué — nunca solo un número. Helix reúne contexto automáticamente (industria, tamaño de empresa, presupuesto), y cuando se menciona un competidor arma una battle card sencilla con puntos de conversación para la siguiente llamada. Los leads calientes se enrutan al vendedor correcto, se sincronizan al CRM y se publican en Slack sin que nadie toque una hoja de cálculo.",
      },
      result: {
        en: "Reps stop hunting through junk leads and spend their time on the ones that actually convert, with every score backed by a reason they can verify instead of a black-box label. Ask Helix now answers “which leads went cold?” with a red, yellow, and green board and a draft check-in that stays unsent until you approve it, and it can hand over a pipeline PDF plus spreadsheet.",
        es: "Los representantes dejan de cazar entre leads sin valor y dedican su tiempo a los que realmente convierten, con cada score respaldado por una razón que pueden verificar en vez de una etiqueta de caja negra. Ask Helix ahora responde “¿qué leads se enfriaron?” con un tablero rojo, amarillo y verde y un borrador de seguimiento que no se envía hasta que lo apruebas, y puede entregar un PDF del pipeline más una hoja de cálculo.",
      },
    },
    demoHref: "https://helix-leads.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-leads-cold.png",
        alt: {
          en: "Ask Helix on Leads: a red, yellow, and green board of cold, slowing, and active leads, with a draft check-in email waiting for approval",
          es: "Ask Helix en Leads: tablero rojo, amarillo y verde de leads fríos, en desaceleración y activos, con un borrador de seguimiento esperando aprobación",
        },
      },
      {
        type: "image",
        src: "helix-ask-leads-pdf.png",
        alt: {
          en: "Ask Helix on Leads handing back pipeline-report.pdf and pipeline-report.xlsx",
          es: "Ask Helix en Leads entregando pipeline-report.pdf y pipeline-report.xlsx",
        },
      },
      {
        type: "image",
        src: "helix-for-leads-desk.png",
        alt: {
          en: "Helix for Leads autonomous triage overview showing ingested leads, high-intent share, median score, HITL pending count, and a live classification stream",
          es: "Vista general de triaje autónomo de Helix for Leads mostrando leads ingeridos, porcentaje de alta intención, score mediano, conteo pendiente de HITL, y un flujo de clasificación en vivo",
        },
      },
      {
        type: "video",
        src: "helix-for-leads-v2.mp4",
        alt: {
          en: "Walkthrough of Helix for Leads (2 minutes 30): lead scoring, inbox triage, follow-up sequences that stop when someone replies, and booking a meeting",
          es: "Recorrido de Helix for Leads (2 minutos 30): calificación de leads, triaje de bandeja, secuencias de seguimiento que se detienen cuando alguien responde y reserva de reuniones",
        },
      },
    ],
  },
  {
    slug: "helix-for-marketing",
    index: "02",
    title: {
      en: "Helix for Marketing",
      es: "Helix for Marketing",
    },
    description: {
      en: "Ad spend dashboards show cost-per-lead. They don't show how much of that spend went to leads that were never going to buy. Helix for Marketing joins live Meta Ads spend against Helix's own lead-quality scores to surface the real hero metric: dollars burned on spam, not just clicks.",
      es: "Los dashboards de gasto publicitario muestran costo por lead. No muestran cuánto de ese gasto fue a leads que nunca iban a comprar. Helix for Marketing cruza el gasto en vivo de Meta Ads contra los propios scores de calidad de lead de Helix para mostrar la métrica hero real: dólares quemados en spam, no solo clics.",
    },
    does: {
      en: "Joins ad spend with lead quality to show what went to spam. Pausing a campaign needs your OK.",
      es: "Cruza el gasto en anuncios con la calidad de los leads para ver cuánto se fue en spam. Pausar una campaña necesita tu OK.",
    },
    image: "helix-for-marketing-banner.webp",
    imageAlt: {
      en: "Helix Marketing artwork: 'AI that shows you where to spend and stops wasted budget.' with Analyze Performance, Optimize Campaigns and You Approve, beside total, wasted and real-lead spend figures, an ad performance table and an Approve Plan button (sample data)",
      es: "Arte de Helix Marketing: 'AI that shows you where to spend and stops wasted budget.' con Analyze Performance, Optimize Campaigns y You Approve, junto a las cifras de gasto total, gasto desperdiciado y leads reales, una tabla de rendimiento de anuncios y un botón Approve Plan (datos de ejemplo)",
    },
    tags: ["Claude API", "Next.js", "Meta Ads API"],
    problemTypes: ["Lead & Sales", "Ops & Sync"],
    caseStudy: {
      problem: {
        en: "An agency was optimizing campaigns against cost-per-lead alone, a metric that looks great even when most of those leads are bots, disposable emails, or click-farm traffic that was never going to convert.",
        es: "Una agencia optimizaba campañas solo contra el costo por lead, una métrica que se ve excelente incluso cuando la mayoría de esos leads son bots, correos desechables, o tráfico de granjas de clics que nunca iba a convertir.",
      },
      approach: {
        en: "Meta Ads spend syncs automatically and joins against Helix's own lead classification, so every campaign carries a real spend-on-spam figure alongside cost-per-hot-lead — not just CPL. Pause and scale decisions write back to Ads Manager, but only after a human confirms the recommendation in the HITL review queue.",
        es: "El gasto de Meta Ads se sincroniza automáticamente y se cruza contra la propia clasificación de leads de Helix, así cada campaña lleva una cifra real de gasto en spam junto al costo por lead caliente — no solo CPL. Las decisiones de pausar y escalar se escriben de vuelta a Ads Manager, pero solo después de que un humano confirma la recomendación en la cola de revisión HITL.",
      },
      result: {
        en: "The team stopped scaling campaigns that looked cheap on CPL but were quietly burning budget on spam traffic, and every pause or scale still waits for a person. Ask Helix draws the wasted spend as a chart — on the live demo, one campaign had put its whole $207.90 into spam leads — and will not pause it until you confirm.",
        es: "El equipo dejó de escalar campañas que se veían baratas por CPL pero quemaban presupuesto en tráfico de spam en silencio, y cada pausa o escala sigue esperando a una persona. Ask Helix dibuja el gasto desperdiciado como gráfica — en la demo en vivo, una campaña había puesto sus $207.90 enteros en leads de spam — y no la pausa hasta que confirmas.",
      },
    },
    demoHref: "https://helix-marketing-two.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-marketing-waste.png",
        alt: {
          en: "Ask Helix on Marketing: a spend chart showing $207.90 wasted on spam leads, with pause still waiting for confirmation",
          es: "Ask Helix en Marketing: gráfica de gasto con $207.90 desperdiciados en leads de spam, y la pausa todavía esperando confirmación",
        },
      },
      {
        type: "image",
        src: "helix-for-marketing-desk.png",
        alt: {
          en: "Helix for Marketing Performance Engine: total ad spend, qualified leads, cost per qualified lead, and campaigns waiting for review",
          es: "Performance Engine de Helix for Marketing: gasto total, leads calificados, costo por lead calificado y campañas esperando revisión",
        },
      },
      {
        type: "video",
        src: "helix-for-marketing-v2.mp4",
        alt: {
          en: "Helix for Marketing, extended walkthrough (V2, 72 seconds)",
          es: "Helix for Marketing, recorrido extendido (V2, 72 segundos)",
        },
      },
    ],
  },
  {
    slug: "helix-for-legal",
    index: "03",
    title: {
      en: "Helix for Legal",
      es: "Helix for Legal",
    },
    description: {
      en: "Helix for Legal reads incoming RFPs and legal opportunities the way a partner would — matching them against the firm's actual practice areas, flagging compliance gaps and incumbent risk, and scoring fit instead of leaving associates to skim every solicitation by hand.",
      es: "Helix for Legal lee las RFP y oportunidades legales entrantes como lo haría un socio — comparándolas contra las áreas de práctica reales de la firma, marcando vacíos de cumplimiento y riesgo de incumbente, y calificando el ajuste en vez de dejar que los asociados revisen cada solicitud a mano.",
    },
    does: {
      en: "Matches each RFP to the firm's practice areas and flags compliance gaps.",
      es: "Compara cada solicitud de propuesta con las áreas de la firma y marca los vacíos de cumplimiento.",
    },
    image: "helix-for-legal-banner.webp",
    imageAlt: {
      en: "Helix Legal artwork: 'AI that reviews contracts and drafts your RFP responses.' with Review Contracts, Draft RFPs and You Approve, beside a vendor agreement with flagged clauses (liability cap, auto-renewal) and a draft that needs your OK (sample data)",
      es: "Arte de Helix Legal: 'AI that reviews contracts and drafts your RFP responses.' con Review Contracts, Draft RFPs y You Approve, junto a un contrato con proveedor con cláusulas señaladas (límite de responsabilidad, renovación automática) y un borrador que necesita tu visto bueno (datos de ejemplo)",
    },
    tags: ["Claude API", "Next.js", "Document Analysis"],
    problemTypes: ["Knowledge & Search", "Data Extraction"],
    caseStudy: {
      problem: {
        en: "Associates were manually reading every incoming RFP end-to-end just to find out whether it matched the firm's practice areas — expensive attorney time spent on documents that were often a poor fit from the first page.",
        es: "Los asociados leían manualmente cada RFP entrante de principio a fin solo para averiguar si encajaba con las áreas de práctica de la firma — tiempo costoso de abogados gastado en documentos que a menudo eran un mal ajuste desde la primera página.",
      },
      approach: {
        en: "Every RFP is extracted and scored against the firm's stated practice areas and qualification rules, with compliance gaps and incumbent-vendor risk surfaced as explicit flags rather than buried in a document nobody re-reads. A win/loss model breaks down modeled performance by method (BEAR, SPI, other) so partners can see where the desk is actually winning.",
        es: "Cada RFP se extrae y se califica contra las áreas de práctica declaradas de la firma y sus reglas de calificación, con los vacíos de cumplimiento y el riesgo de proveedor incumbente mostrados como marcas explícitas en vez de enterrados en un documento que nadie vuelve a leer. Un modelo de ganancia/pérdida desglosa el desempeño modelado por método (BEAR, SPI, otro) para que los socios vean dónde realmente está ganando el equipo.",
      },
      result: {
        en: "Partners triage opportunities from a single match score instead of a stack of PDFs, and every RFP that reaches the review queue already carries its compliance gaps and win-likelihood attached. Ask Helix answers “what can I win this week?” with a calendar and a score ring, and names the main risk instead of hiding it.",
        es: "Los socios priorizan oportunidades desde un único score de coincidencia en vez de una pila de PDFs, y cada RFP que llega a la cola de revisión ya trae consigo sus vacíos de cumplimiento y probabilidad de ganar. Ask Helix responde “¿qué puedo ganar esta semana?” con un calendario y un anillo de score, y nombra el riesgo principal en vez de esconderlo.",
      },
    },
    demoHref: "https://helix-legal.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-legal-rfps.png",
        alt: {
          en: "Ask Helix on Legal: a December calendar and a scored RFP with its main risk called out",
          es: "Ask Helix en Legal: calendario de diciembre y una RFP con score y su riesgo principal señalado",
        },
      },
      {
        type: "image",
        src: "helix-for-legal-desk.png",
        alt: {
          en: "Helix for Legal dashboard showing hot/warm/cold RFP share, matched opportunities with compliance gap flags, and a client qualification profile",
          es: "Dashboard de Helix for Legal mostrando el reparto de RFP calientes/tibias/frías, oportunidades emparejadas con marcas de vacíos de cumplimiento, y un perfil de calificación de cliente",
        },
      },
      {
        type: "video",
        src: "helix-for-legal.mp4",
        alt: {
          en: "Walkthrough of Helix for Legal: matching an incoming RFP against practice areas, flagging compliance gaps, and the client qualification profile",
          es: "Recorrido de Helix for Legal: emparejando una RFP entrante contra las áreas de práctica, marcando vacíos de cumplimiento, y el perfil de calificación de cliente",
        },
      },
    ],
  },
  {
    slug: "helix-for-inbox",
    index: "04",
    title: {
      en: "Helix for Inbox",
      es: "Helix for Inbox",
    },
    description: {
      en: "An executive assistant's inbox is a triage problem, not a to-do list. Helix for Inbox ranks incoming threads by urgency, drafts a response for the routine ones, and blocks anything that looks like spam — with a human-review queue for anything the model isn't confident about.",
      es: "El inbox de un asistente ejecutivo es un problema de triaje, no una lista de pendientes. Helix for Inbox ordena los hilos entrantes por urgencia, redacta una respuesta para los casos rutinarios y bloquea lo que parece spam — con una cola de revisión humana para todo lo que el modelo no tiene claro.",
    },
    does: {
      en: "Ranks threads by urgency and drafts replies. You approve before anything is sent.",
      es: "Ordena los correos por urgencia y redacta respuestas. Tú apruebas antes de que salga nada.",
    },
    image: "helix-for-inbox-banner.webp",
    imageAlt: {
      en: "Helix Inbox artwork: 'AI that sorts your inbox and drafts the replies.' with Sort Emails, Draft Replies and You Approve, beside an inbox list and a drafted reply with an Approve button (sample data)",
      es: "Arte de Helix Inbox: 'AI that sorts your inbox and drafts the replies.' con Sort Emails, Draft Replies y You Approve, junto a una lista de correos y una respuesta redactada con un botón Approve (datos de ejemplo)",
    },
    tags: ["Claude API", "Next.js", "Multi-Agent"],
    problemTypes: ["Ops & Sync", "Lead & Sales"],
    caseStudy: {
      problem: {
        en: "An executive assistant was spending the first hour of every day just sorting a shared inbox by hand — urgent client threads sat next to spam with no way to tell them apart at a glance.",
        es: "Una asistente ejecutiva pasaba la primera hora de cada día simplemente ordenando a mano un inbox compartido — hilos urgentes de clientes quedaban junto a spam sin forma de distinguirlos de un vistazo.",
      },
      approach: {
        en: "Every incoming thread is scored for urgency and intent, then routed into open, needs-review, urgent, or blocked — never silently dropped. Routine threads get an AI-drafted reply the assistant can approve in seconds; anything ambiguous lands in the HITL queue instead of being auto-sent.",
        es: "Cada hilo entrante se califica por urgencia e intención, y luego se enruta a abierto, en revisión, urgente o bloqueado — nunca se descarta en silencio. Los hilos rutinarios reciben una respuesta redactada por IA que la asistente puede aprobar en segundos; todo lo ambiguo cae en la cola HITL en vez de enviarse automáticamente.",
      },
      result: {
        en: "The assistant opens a ranked queue instead of a raw inbox, spam is pre-filtered before it's ever seen, and every AI-drafted reply is a starting point to approve or edit — never sent without a human in the loop. Ask Helix opens on a digest of what is urgent, then drafts the replies that can be written and leaves the rest for you.",
        es: "La asistente abre una cola priorizada en vez de un inbox crudo, el spam se filtra antes de siquiera verse, y cada respuesta redactada por IA es un punto de partida para aprobar o editar — nunca se envía sin un humano en el proceso. Ask Helix abre con un resumen de lo urgente, luego redacta las respuestas que sí puede escribir y deja el resto para ti.",
      },
    },
    demoHref: "https://helix-inbox-theta.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-inbox-digest.png",
        alt: {
          en: "Ask Helix on Inbox: today's digest with open, urgent, to-review, and needs-a-reply counts",
          es: "Ask Helix en Inbox: el resumen de hoy con conteos de abiertos, urgentes, por revisar y que necesitan respuesta",
        },
      },
      {
        type: "image",
        src: "helix-ask-inbox-replies.png",
        alt: {
          en: "Ask Helix on Inbox: drafted replies grouped for approval, with the ones it could not draft left for a person",
          es: "Ask Helix en Inbox: respuestas en borrador agrupadas para aprobación, y las que no pudo redactar dejadas para una persona",
        },
      },
      {
        type: "image",
        src: "helix-for-inbox-desk.png",
        alt: {
          en: "Helix for Inbox triage dashboard showing open, needs-review, urgent, and blocked thread counts, a ranked queue, and an AI-drafted reply panel",
          es: "Dashboard de triaje de Helix for Inbox mostrando conteos de hilos abiertos, en revisión, urgentes y bloqueados, una cola priorizada y un panel de respuesta redactada por IA",
        },
      },
      {
        type: "video",
        src: "helix-for-inbox-v2.mp4",
        alt: {
          en: "Helix for Inbox walkthrough (2 minutes 36)",
          es: "Recorrido de Helix for Inbox (2 minutos 36)",
        },
      },
    ],
  },
  {
    slug: "helix-for-commerce",
    index: "05",
    title: {
      en: "Helix for Commerce",
      es: "Helix for Commerce",
    },
    description: {
      en: "A commerce operations dashboard that scores every order for fraud risk with a cited reason, predicts stockouts before they happen, and keeps the humans in charge: no order gets auto-approved or auto-cancelled without a person clicking the button.",
      es: "Un dashboard de operaciones de comercio que califica cada orden por riesgo de fraude con una razón citada, predice quiebres de stock antes de que ocurran, y mantiene a los humanos al mando: ninguna orden se aprueba o cancela automáticamente sin que una persona presione el botón.",
    },
    does: {
      en: "Scores each order for fraud risk with the reason, and warns before stock runs out.",
      es: "Puntúa el riesgo de fraude de cada pedido con su razón, y avisa antes de que se agote el inventario.",
    },
    image: "helix-for-commerce-banner.webp",
    imageAlt: {
      en: "Helix Commerce artwork: 'AI that watches stock and flags risky orders.' with Inventory Alerts, Purchase Order Drafts and You Decide, beside a dashboard with total inventory, pending orders, risk alerts, a stock levels chart and a risky orders list (sample data)",
      es: "Arte de Helix Commerce: 'AI that watches stock and flags risky orders.' con Inventory Alerts, Purchase Order Drafts y You Decide, junto a un dashboard con inventario total, pedidos pendientes, alertas de riesgo, un gráfico de niveles de stock y una lista de pedidos riesgosos (datos de ejemplo)",
    },
    tags: ["Claude API", "Next.js", "Shopify"],
    problemTypes: ["Ops & Sync", "Data Extraction"],
    caseStudy: {
      problem: {
        en: "A growing store had no systematic way to catch fraudulent orders before fulfillment, and stockouts were discovered only after a customer complained — both problems that get more expensive the later they're caught.",
        es: "Una tienda en crecimiento no tenía una forma sistemática de detectar órdenes fraudulentas antes del cumplimiento, y los quiebres de stock se descubrían solo después de que un cliente se quejaba — ambos problemas se vuelven más caros cuanto más tarde se detectan.",
      },
      approach: {
        en: "Every order is scored on ingest using deterministic risk signals (first-time buyer plus high value, billing/shipping name mismatch, incomplete address, pending payment) with an optional Claude pass for nuance — never the reverse. High and critical-risk orders route to a human review panel with the exact reasoning shown, and inventory is predicted against sales velocity so restocks happen before a stockout, not after.",
        es: "Cada orden se califica al ingresar usando señales de riesgo determinísticas (comprador primerizo más alto valor, discrepancia entre nombre de facturación/envío, dirección incompleta, pago pendiente) con un paso opcional de Claude para matices — nunca al revés. Las órdenes de riesgo alto y crítico se enrutan a un panel de revisión humana con el razonamiento exacto mostrado, y el inventario se predice contra la velocidad de ventas para que los reabastecimientos ocurran antes de un quiebre de stock, no después.",
      },
      result: {
        en: "No order above the risk threshold ships without a human decision, every flagged order shows the specific signals that triggered it instead of an opaque score, and the reorder queue surfaces stockouts with enough lead time to act. Ask Helix draws stock gauges for what is running out and will not place a reorder until you confirm.",
        es: "Ninguna orden por encima del umbral de riesgo se despacha sin una decisión humana, cada orden marcada muestra las señales específicas que la activaron en vez de un score opaco, y la cola de reabastecimiento muestra los quiebres de stock con suficiente tiempo de anticipación para actuar. Ask Helix dibuja medidores de stock de lo que se está agotando y no hace el pedido hasta que confirmas.",
      },
    },
    demoHref: "https://helixcommerce.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-commerce-restock.png",
        alt: {
          en: "Ask Helix on Commerce: stock gauges for products that need restocking, with the reorder still waiting for confirmation",
          es: "Ask Helix en Commerce: medidores de stock de productos por reponer, con el pedido todavía esperando confirmación",
        },
      },
      {
        type: "image",
        src: "helix-for-commerce-desk.png",
        alt: {
          en: "Helix for Commerce dashboard showing a live orders stream with AI risk scores, an order fraud-review panel with cited reasoning, and inventory alerts",
          es: "Dashboard de Helix for Commerce mostrando un flujo de órdenes en vivo con scores de riesgo de IA, un panel de revisión de fraude con razonamiento citado, y alertas de inventario",
        },
      },
      {
        type: "video",
        src: "helix-for-commerce-v2.mp4",
        alt: {
          en: "Helix for Commerce, extended walkthrough (V2, 72 seconds)",
          es: "Helix for Commerce, recorrido extendido (V2, 72 segundos)",
        },
      },
    ],
  },
  {
    slug: "helix-for-real-estate",
    index: "06",
    title: {
      en: "Helix for Real Estate",
      es: "Helix for Real Estate",
    },
    description: {
      en: "An agent deal desk that matches every buyer to the right listing with a transparent score, flags the buyers who went cold, and drafts the follow-up. Helix proposes, the agent approves: nothing is published or sent without a click.",
      es: "Un escritorio de operaciones para agentes inmobiliarios que empareja cada comprador con la propiedad correcta con un score transparente, marca a los compradores que se enfriaron y redacta el seguimiento. Helix propone, el agente aprueba: nada se publica ni se envía sin un clic.",
    },
    does: {
      en: "Matches buyers to listings with a transparent score and drafts the follow-up.",
      es: "Empareja compradores con propiedades con una puntuación transparente y redacta el seguimiento.",
    },
    image: "helix-for-real-estate-banner.webp",
    imageAlt: {
      en: "Helix Real Estate artwork: 'AI that ranks buyers and plans showings. You approve every message.' with Hot Buyers, Showing Route and You Decide, beside a map of Saturday showings, a buyer match score and a Send confirmations button (sample data)",
      es: "Arte de Helix Real Estate: 'AI that ranks buyers and plans showings. You approve every message.' con Hot Buyers, Showing Route y You Decide, junto a un mapa de las visitas del sábado, un puntaje de compatibilidad del comprador y un botón Send confirmations (datos de ejemplo)",
    },
    tags: ["Claude API","Next.js","Rules-based Scoring"],
    problemTypes: ["Lead & Sales","Ops & Sync"],
    caseStudy: {
      problem: {
        en: "An agent juggling dozens of listings and buyers loses track of who fits what, which buyers have gone quiet, and which showings ended without feedback — so good matches are missed and follow-ups slip.",
        es: "Un agente que maneja decenas de propiedades y compradores pierde el hilo de quién encaja con qué, qué compradores se quedaron en silencio y qué visitas terminaron sin retroalimentación — así que se pierden buenos emparejamientos y los seguimientos se atrasan.",
      },
      approach: {
        en: "Buyer-to-listing matching runs on a deterministic, rules-based score, so the number is explainable and repeatable. Claude is optional and only drafts language on top: answers to questions like which buyers fit a listing, and outreach drafts for cold buyers. Anything that changes data becomes a proposal that waits for the agent's click, and the desk never guesses a commission rate.",
        es: "El emparejamiento comprador-propiedad corre sobre un score determinístico basado en reglas, así el número es explicable y repetible. Claude es opcional y solo redacta lenguaje encima: respuestas a preguntas como qué compradores encajan con una propiedad, y borradores de contacto para compradores fríos. Todo lo que cambia datos se convierte en una propuesta que espera el clic del agente, y el escritorio nunca adivina una tasa de comisión.",
      },
      result: {
        en: "The desk surfaces hot buyers, buyers with no visit in 15 or more days, and visits waiting for feedback in one view, with every answer linked to the records behind it. Ask Helix plans Saturday showings as a timeline and says the order of visits is a sketch, not a street map.",
        es: "El escritorio muestra en una sola vista los compradores calientes, los compradores sin visita en 15 días o más, y las visitas pendientes de retroalimentación, con cada respuesta enlazada a los registros que la respaldan. Ask Helix arma las visitas del sábado como una línea de tiempo y aclara que el orden es un esquema, no un mapa de calles.",
      },
    },
    demoHref: "https://helix-real-estate.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-real-estate-showings.png",
        alt: {
          en: "Ask Helix on Real Estate: Saturday showings laid out as a visit order, labeled as a sketch rather than a street map",
          es: "Ask Helix en Real Estate: visitas del sábado en orden de recorrido, marcadas como esquema y no como mapa de calles",
        },
      },
      {
        type: "image",
        src: "helix-for-real-estate-desk.png",
        alt: {
          en: "Helix for Real Estate dashboard showing active listing value, hot buyer share, buyers with no recent visit, and the Ask Helix assistant with a matching engine panel",
          es: "Dashboard de Helix for Real Estate mostrando valor de listados activos, porcentaje de compradores calientes, compradores sin visita reciente, y el asistente Ask Helix con un panel del motor de emparejamiento",
        },
      },
      {
        type: "video",
        src: "helix-for-real-estate-v3.mp4",
        alt: {
          en: "Helix for Real Estate walkthrough (V3, 72 seconds)",
          es: "Recorrido de Helix for Real Estate (V3, 72 segundos)",
        },
      },
    ],
  },
  {
    slug: "helix-for-social-media",
    index: "07",
    title: {
      en: "Helix for Social Media",
      es: "Helix for Social Media",
    },
    description: {
      en: "A content desk that plans a calendar across channels, drafts posts in a saved brand voice, and scores each draft on form before a person signs off. Approving a post records the sign-off — it never publishes on its own.",
      es: "Un escritorio de contenido que planifica un calendario entre canales, redacta publicaciones con una voz de marca guardada y califica cada borrador por su forma antes de que una persona lo apruebe. Aprobar una publicación registra la aprobación — nunca publica por su cuenta.",
    },
    does: {
      en: "Plans the calendar and drafts posts in your brand voice. A person signs off.",
      es: "Planifica el calendario y redacta publicaciones con la voz de tu marca. Una persona aprueba.",
    },
    image: "helix-for-social-media-banner.webp",
    imageAlt: {
      en: "Helix Social artwork: 'AI that plans and drafts your week of posts.' with Week Planner, Post Drafts and You Decide, beside a content calendar and an Approve week button (sample data)",
      es: "Arte de Helix Social: 'AI that plans and drafts your week of posts.' con Week Planner, Post Drafts y You Decide, junto a un calendario de contenido y un botón Approve week (datos de ejemplo)",
    },
    tags: ["Claude API","Next.js","Human-in-the-loop"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {
      problem: {
        en: "Small teams plan content in scattered docs, draft in whatever tone comes to mind, and approve posts by gut feel — so quality varies and nobody can say which posts are actually ready.",
        es: "Los equipos pequeños planifican contenido en documentos dispersos, redactan con el tono que se les ocurre y aprueban publicaciones por intuición — así la calidad varía y nadie puede decir qué publicaciones están realmente listas.",
      },
      approach: {
        en: "Each draft gets a readiness score from visible checks (length, hashtags, call to action, brand voice, visual brief), and the score says it measures form, not reach or revenue. Posts move through a drafted, in review, approved funnel, and a person signs off on each one. The desk states plainly that no network is connected, so approving publishes nothing.",
        es: "Cada borrador recibe un score de preparación a partir de revisiones visibles (longitud, hashtags, llamado a la acción, voz de marca, brief visual), y el score aclara que mide forma, no alcance ni ingresos. Las publicaciones avanzan por un embudo de borrador, en revisión y aprobado, y una persona aprueba cada una. El escritorio dice con claridad que no hay ninguna red conectada, así que aprobar no publica nada.",
      },
      result: {
        en: "One view shows what is in review, what is ready to approve, and the planned mix by channel and pillar, with every number sourced to the desk's own post data. Ask Helix lays the week out as a calendar and will not publish anything until you confirm. The demo runs on a sample workspace and labels it as sample data.",
        es: "Una sola vista muestra qué está en revisión, qué está listo para aprobar y la mezcla planificada por canal y pilar, con cada número respaldado por los datos de publicaciones del propio escritorio. Ask Helix arma la semana como calendario y no publica nada hasta que confirmas. La demo corre sobre un espacio de trabajo de ejemplo y lo etiqueta como datos de ejemplo.",
      },
    },
    demoHref: "https://helix-social.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-social-week.png",
        alt: {
          en: "Ask Helix on Social: a seven-day content calendar with posts marked approved, needs review, draft, or changes requested",
          es: "Ask Helix en Social: calendario de contenido de siete días con publicaciones marcadas como aprobadas, por revisar, borrador o con cambios pedidos",
        },
      },
      {
        type: "image",
        src: "helix-for-social-desk.png",
        alt: {
          en: "Helix for Social Media content desk showing posts in review, ready to approve, an approval funnel, a readiness score, and the mix of posts by channel and content pillar",
          es: "Escritorio de contenido de Helix for Social Media mostrando publicaciones en revisión, listas para aprobar, un embudo de aprobación, un score de preparación, y la mezcla de publicaciones por canal y pilar de contenido",
        },
      },
      {
        type: "video",
        src: "helix-for-social-v3.mp4",
        alt: {
          en: "Helix for Social walkthrough (V3, 54 seconds)",
          es: "Recorrido de Helix for Social (V3, 54 segundos)",
        },
      },
    ],
  },
  {
    slug: "helix-for-data",
    index: "08",
    title: {
      en: "Helix for Data",
      es: "Helix for Data",
    },
    description: {
      en: "A data-cleaning desk for messy files. Safe rules fix what is unambiguous, and ambiguous cells wait in a human review queue — Helix never guesses a date like 03/04 or invents an email. Every export is a new file; the original is never overwritten.",
      es: "Un escritorio de limpieza de datos para archivos desordenados. Reglas seguras corrigen lo que no es ambiguo, y las celdas ambiguas esperan en una cola de revisión humana — Helix nunca adivina una fecha como 03/04 ni inventa un correo. Cada exportación es un archivo nuevo; el original nunca se sobrescribe.",
    },
    does: {
      en: "Fixes what is unambiguous and leaves doubtful cells for you to decide.",
      es: "Corrige lo que no admite dudas y deja las celdas dudosas para que decidas tú.",
    },
    image: "helix-for-data-banner.webp",
    imageAlt: {
      en: "Helix Data artwork: 'AI that cleans and dedupes your spreadsheets.' with Clean Data, Remove Duplicates and Get Insights, beside an upload panel, a data quality score of 92% and a cleaned preview table (sample data)",
      es: "Arte de Helix Data: 'AI that cleans and dedupes your spreadsheets.' con Clean Data, Remove Duplicates y Get Insights, junto a un panel de carga, un puntaje de calidad de datos de 92% y una tabla de vista previa limpia (datos de ejemplo)",
    },
    tags: ["Next.js","TypeScript","Human-in-the-loop"],
    problemTypes: ["Data Extraction"],
    caseStudy: {
      problem: {
        en: "Cleaning a dirty CSV by script or by hand either overwrites the original or silently guesses at ambiguous values, and nobody can later tell which cells were changed or why.",
        es: "Limpiar un CSV sucio con un script o a mano sobrescribe el original o adivina en silencio valores ambiguos, y después nadie puede saber qué celdas cambiaron ni por qué.",
      },
      approach: {
        en: "The pipeline reads, profiles, maps, verifies, builds a cell-level diff, waits for a person to approve, and only then exports. Each upload keeps an immutable original and cleaning writes a copy. Deterministic rules auto-approve the safe cells; anything ambiguous goes to the human queue. The demo runs in a limited mode that calls no model and answers questions by citing cells on the desk.",
        es: "El pipeline lee, perfila, mapea, verifica, construye un diff a nivel de celda, espera la aprobación de una persona y solo entonces exporta. Cada carga conserva un original inmutable y la limpieza escribe una copia. Reglas determinísticas aprueban automáticamente las celdas seguras; todo lo ambiguo va a la cola humana. La demo corre en un modo limitado que no llama a ningún modelo y responde preguntas citando celdas del escritorio.",
      },
      result: {
        en: "Ask Helix lists the cells still waiting — ambiguous dates it will not guess, and values that are not emails — and an export stays labeled as the original table until you confirm the clean one. The original file is never overwritten.",
        es: "Ask Helix lista las celdas que siguen esperando — fechas ambiguas que no adivina, y valores que no son correos — y una exportación sigue etiquetada como la tabla original hasta que confirmas la limpia. El archivo original nunca se sobrescribe.",
      },
    },
    demoHref: "https://helix-data.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-ask-data-review.png",
        alt: {
          en: "Ask Helix on Data: four cells waiting for review, including dates it refuses to guess",
          es: "Ask Helix en Data: cuatro celdas esperando revisión, incluidas fechas que se niega a adivinar",
        },
      },
      {
        type: "image",
        src: "helix-ask-data-csv.png",
        alt: {
          en: "Ask Helix on Data: CSV and spreadsheet downloads still marked as the original table because nothing has been confirmed",
          es: "Ask Helix en Data: descargas CSV y de hoja de cálculo todavía marcadas como la tabla original porque nada se ha confirmado",
        },
      },
      {
        type: "image",
        src: "helix-for-data-desk.png",
        alt: {
          en: "Helix for Data dashboard showing dataset count, cells waiting for human review, auto-approved cells, and a chart splitting auto-approved from human-review cells",
          es: "Dashboard de Helix for Data mostrando la cantidad de datasets, celdas esperando revisión humana, celdas aprobadas automáticamente, y un gráfico que separa las celdas aprobadas automáticamente de las de revisión humana",
        },
      },
    ],
  },
  {
    slug: "helix-for-video",
    index: "09",
    title: {
      en: "Helix for Video",
      es: "Helix for Video",
    },
    description: {
      en: "A video desk that turns a long recording into short clips and waits. Ask Helix shows which clips are ready and which still need a person. Rendering starts only after you approve, and nothing is sent to Social until you confirm.",
      es: "Un escritorio de video que convierte una grabación larga en clips cortos y espera. Ask Helix muestra qué clips están listos y cuáles todavía necesitan a una persona. El render empieza solo después de que apruebas, y nada se envía a Social hasta que confirmas.",
    },
    does: {
      en: "Turns a long recording into short clips. Rendering starts when you approve.",
      es: "Convierte una grabación larga en clips cortos. El render empieza cuando apruebas.",
    },
    image: "helix-for-video-banner.jpg",
    imageAlt: {
      en: "Helix Video artwork: 'AI that turns long videos into short clips.' with Find Highlights, Create Clips and You Decide, beside a video studio, a list of generated clips and a Download Clips button (sample data)",
      es: "Arte de Helix Video: 'AI that turns long videos into short clips.' con Find Highlights, Create Clips y You Decide, junto a un estudio de video, una lista de clips generados y un botón Download Clips (datos de ejemplo)",
    },
    tags: ["Next.js", "Human-in-the-loop"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {
      problem: {
        en: "A long webinar sits uncut because turning it into posts means someone has to watch it, pick the moments, and remember not to publish the rough cut.",
        es: "Un webinar largo se queda sin cortar porque convertirlo en publicaciones implica que alguien lo vea, elija los momentos y recuerde no publicar el corte en bruto.",
      },
      approach: {
        en: "Ask Helix lists the clips already on the desk, marks which ones are ready, and keeps the rest in review. Approving a clip is what starts rendering. Sending one to Social creates a draft, and the desk says plainly that nothing is published from here.",
        es: "Ask Helix lista los clips que ya están en el escritorio, marca cuáles están listos y deja el resto en revisión. Aprobar un clip es lo que empieza el render. Enviar uno a Social crea un borrador, y el escritorio dice con claridad que desde aquí no se publica nada.",
      },
      result: {
        en: "On the live demo, Ask Helix showed three clips from a sample webinar: one ready and two waiting. The next step is a confirm, not an automatic post.",
        es: "En la demo en vivo, Ask Helix mostró tres clips de un webinar de ejemplo: uno listo y dos en espera. El siguiente paso es una confirmación, no una publicación automática.",
      },
    },
    demoHref: "https://helix-video.vercel.app",
    gallery: [
      {
        type: "image",
        src: "helix-for-video-desk.png",
        alt: {
          en: "Helix for Video projects page: upload a long video, Helix proposes short clips, and a person approves each one before it is rendered",
          es: "Página de proyectos de Helix for Video: sube un video largo, Helix propone clips cortos y una persona aprueba cada uno antes de renderizarlo",
        },
      },
      {
        type: "image",
        src: "helix-ask-video-clips.png",
        alt: {
          en: "Ask Helix on Video: three vertical clips with ready and waiting-for-review labels",
          es: "Ask Helix en Video: tres clips verticales con etiquetas de listo y esperando revisión",
        },
      },
    ],
  },
  {
    slug: "helix-hub",
    index: "10",
    title: {
      en: "Helix Hub",
      es: "Helix Hub",
    },
    description: {
      en: "The front door of Helix. One morning briefing gathers what every desk found, a Needs-you list holds every approval in one place, and Ask Helix reads across the desks without changing anything. Nothing runs until a person approves it.",
      es: "La puerta de entrada de Helix. Un resumen de la mañana reúne lo que encontró cada escritorio, una lista Needs you concentra todas las aprobaciones en un solo lugar, y Ask Helix lee a través de los escritorios sin cambiar nada. Nada se ejecuta hasta que una persona lo aprueba.",
    },
    image: "helix-hub-banner.webp",
    does: {
      en: "Gathers what every desk found into one morning briefing. Each approval waits until you confirm it.",
      es: "Reúne lo que encontró cada escritorio en un resumen de la mañana. Cada aprobación espera a que la confirmes.",
    },
    imageAlt: {
      en: "Helix Hub artwork: 'Every desk, one morning briefing.' with Morning Briefing, Needs You and You Approve, beside a good-morning briefing that lists what each desk is holding (leads, inbox, commerce, legal, social) and a Review all button (sample data)",
      es: "Arte de Helix Hub: 'Every desk, one morning briefing.' con Morning Briefing, Needs You y You Approve, junto a un resumen de buenos días que lista lo que tiene cada escritorio (leads, inbox, commerce, legal, social) y un botón Review all (datos de ejemplo)",
    },
    tags: ["Next.js", "TypeScript", "Human-in-the-loop"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {
      problem: {
        en: "Every desk has its own queue, so the person in charge has to open each app every morning just to find out what is waiting for them.",
        es: "Cada escritorio tiene su propia cola, así que la persona a cargo tiene que abrir cada app cada mañana solo para saber qué la está esperando.",
      },
      approach: {
        en: "Once a day the Hub asks each desk what it found and stores one briefing per organization per local day. Approvals from every desk land in one Needs-you list, and each one runs only after a person confirms it. Ask Helix in the Hub is read-only: it reports which desk owns a change instead of making the change.",
        es: "Una vez al día el Hub le pregunta a cada escritorio qué encontró y guarda un resumen por organización y por día local. Las aprobaciones de todos los escritorios llegan a una sola lista Needs you, y cada una se ejecuta solo después de que una persona la confirma. Ask Helix en el Hub es de solo lectura: informa qué escritorio es dueño de un cambio en lugar de hacer el cambio.",
      },
      result: {
        en: "One briefing and one approvals list replace a tour of every desk. Each item belongs to the desk that raised it, and an approval is recorded only when a person confirms it.",
        es: "Un resumen y una lista de aprobaciones reemplazan un recorrido por cada escritorio. Cada elemento pertenece al escritorio que lo generó, y una aprobación se registra solo cuando una persona la confirma.",
      },
    },
  },
  {
    slug: "confidence-extraction",
    index: "11",
    title: {
      en: "Confidence-Scored Extraction Agent",
      es: "Agente de Extracción con Nivel de Confianza",
    },
    description: {
      en: "Teams pulling data from documents by hand had no way to know what was actually safe to trust. This extracts structured fields from invoices, contracts, and resumes, scoring each value's confidence and citing the exact source it came from.",
      es: "Los equipos que extraían datos de documentos a mano no tenían forma de saber qué era realmente seguro confiar. Esto extrae campos estructurados de facturas, contratos y hojas de vida, calificando la confianza de cada valor y citando la fuente exacta de donde salió.",
    },
    image: "confidence-extraction.png",
    imageAlt: {
      en: "Confidence Extraction Demo interface showing structured invoice fields with per-field confidence scores and cited source text",
      es: "Interfaz de la demo de Confidence Extraction mostrando campos estructurados de una factura con niveles de confianza por campo y texto fuente citado",
    },
    tags: ["Claude API", "TypeScript", "Next.js"],
    problemTypes: ["Data Extraction"],
    caseStudy: {
      problem: {
        en: "Manual document review doesn't scale. Reviewers were re-checking every extracted field by hand because there was no way to tell which values were safe to trust and which needed a second look.",
        es: "La revisión manual de documentos no escala. Los revisores volvían a chequear cada campo extraído a mano porque no había forma de saber qué valores eran seguros de confiar y cuáles necesitaban una segunda mirada.",
      },
      approach: {
        en: "Built on Claude's tool-use to force structured output per field, then required each value to carry the exact source substring it was extracted from. Confidence isn't just the model's self-reported certainty: it's checked against whether the quoted evidence actually supports the value, so a fluent but wrong answer can't pass as high-confidence.",
        es: "Construido sobre el tool-use de Claude para forzar una salida estructurada por campo, exigiendo además que cada valor lleve el fragmento exacto de la fuente de donde fue extraído. La confianza no es solo la certeza autoreportada del modelo: se verifica contra si la evidencia citada realmente respalda el valor, así una respuesta fluida pero incorrecta no puede pasar como de alta confianza.",
      },
      result: {
        en: "Reviewers now only open the fields flagged below threshold, cutting manual verification down to the minority of extractions that genuinely need a human, with an audit trail showing exactly why each value was trusted.",
        es: "Los revisores ahora solo abren los campos marcados por debajo del umbral, reduciendo la verificación manual a la minoría de extracciones que genuinamente necesitan un humano, con un rastro de auditoría que muestra exactamente por qué se confió en cada valor.",
      },
    },
    demoHref: "https://portfolio-confidence-extraction.vercel.app",
  },
  {
    slug: "rag-assistant",
    index: "12",
    title: {
      en: "Internal Knowledge Assistant",
      es: "Asistente de Conocimiento Interno",
    },
    description: {
      en: "Answers to internal questions lived scattered across documents nobody had time to search through. This retrieval-augmented assistant answers only from that documentation, citing the exact source and passage, and says so when nothing relevant is found.",
      es: "Las respuestas a preguntas internas vivían dispersas en documentos que nadie tenía tiempo de revisar. Este asistente con recuperación aumentada responde solo desde esa documentación, citando la fuente y el pasaje exacto, y lo dice claramente cuando no encuentra nada relevante.",
    },
    image: "rag-assistant.png",
    imageAlt: {
      en: "Internal Knowledge Assistant chat interface showing a sourced answer with cited SOP passages and retrieval-match percentages",
      es: "Interfaz de chat del Asistente de Conocimiento Interno mostrando una respuesta con fuente citada, pasajes de SOP referenciados y porcentajes de coincidencia de recuperación",
    },
    tags: ["Claude API", "Embeddings", "Supabase"],
    problemTypes: ["Knowledge & Search"],
    caseStudy: {
      problem: {
        en: "Internal documentation existed but nobody trusted it enough to rely on: search either returned nothing or too much, with no way to know if an answer was actually grounded in the source.",
        es: "La documentación interna existía, pero nadie confiaba lo suficiente en ella como para usarla: la búsqueda devolvía nada o demasiado, sin forma de saber si una respuesta realmente estaba respaldada por la fuente.",
      },
      approach: {
        en: "A RAG pipeline (Voyage embeddings, Supabase pgvector) retrieves the actual passages behind every answer, and the assistant is instructed to answer only from what it retrieved, citing the exact document and passage, refusing outright when nothing relevant comes back instead of guessing.",
        es: "Un pipeline de RAG (embeddings de Voyage, pgvector de Supabase) recupera los pasajes reales detrás de cada respuesta, y se le indica al asistente que responda solo desde lo que recuperó, citando el documento y pasaje exacto, negándose por completo cuando no vuelve nada relevante en vez de adivinar.",
      },
      result: {
        en: "Every answer is traceable to a real passage, and the refusal path (arguably the more important feature) means the assistant never quietly fills a gap with a plausible-sounding fabrication.",
        es: "Cada respuesta es rastreable a un pasaje real, y el camino de negación (posiblemente la función más importante) hace que el asistente nunca llene un vacío en silencio con una invención que suena creíble.",
      },
    },
    demoHref: "https://rag-knowledge-demo.vercel.app",
  },
  {
    slug: "sync-dashboard",
    index: "13",
    title: {
      en: "Multi-System Sync Dashboard",
      es: "Dashboard de Sincronización Multi-Sistema",
    },
    description: {
      en: "A business running multiple systems had no way to catch when records drifted out of sync. This reconciles CRM, billing, and operations data, surfacing drift field by field and tracking what's been reviewed versus resolved.",
      es: "Un negocio que corría varios sistemas no tenía forma de detectar cuándo los registros se desincronizaban. Esto concilia datos de CRM, facturación y operaciones, mostrando el desfase campo por campo y llevando registro de qué se ha revisado versus resuelto.",
    },
    image: "sync-dashboard.png",
    imageAlt: {
      en: "Sync and Drift Dashboard showing CRM, Billing, and Ops Tracker discrepancies alongside a sync health chart over time",
      es: "Dashboard de Sincronización y Desfase mostrando discrepancias entre CRM, Facturación y el tracker de Operaciones junto a un gráfico de salud de sincronización en el tiempo",
    },
    tags: ["Next.js", "Supabase", "TypeScript"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {
      problem: {
        en: "CRM, billing, and an operations spreadsheet drifted out of sync silently: nobody noticed a mismatch until it caused a real problem downstream.",
        es: "El CRM, la facturación y una hoja de cálculo de operaciones se desincronizaban en silencio: nadie notaba una discrepancia hasta que causaba un problema real más adelante.",
      },
      approach: {
        en: "Field-by-field and record-level reconciliation across all three systems, run on a schedule, with discrepancies tracked by fingerprint so a fix (or a false alarm) is resolved permanently instead of re-flagging the same drift every run.",
        es: "Conciliación campo por campo y a nivel de registro entre los tres sistemas, ejecutada en un horario fijo, con las discrepancias rastreadas por huella única para que una corrección (o una falsa alarma) quede resuelta permanentemente en vez de volver a marcarse en cada corrida.",
      },
      result: {
        en: "Drift is caught within a day instead of being discovered by accident weeks later, with a review queue that shows exactly what changed and where.",
        es: "El desfase se detecta en un día en vez de descubrirse por accidente semanas después, con una cola de revisión que muestra exactamente qué cambió y dónde.",
      },
    },
    demoHref: "https://sync-dashboard-demo.vercel.app",
  },
  {
    slug: "n8n-lead-intake",
    index: "A1",
    tool: "n8n",
    title: {"en":"Auditable Lead Intake in n8n","es":"Captura de Leads Auditable en n8n"},
    description: {"en":"An inbound-lead workflow where rules decide and AI only advises. Every lead is validated, de-duplicated, scored against an ICP, judged by Claude with a confidence level and verbatim quotes, and held for a person when the gate says so. Each lead leaves an evidence file.","es":"Un flujo de leads entrantes donde las reglas deciden y la IA solo aconseja. Cada lead se valida, se desduplica, se puntúa contra un ICP, lo juzga Claude con un nivel de confianza y citas textuales, y espera a una persona cuando la compuerta lo exige. Cada lead deja un archivo de evidencia."},
    image: "n8n-lead-intake-cover.webp",
    imageAlt: {"en":"Cover card for Auditable Lead Intake in n8n: seven steps from intake and AI judgment through the gate, human approval, CRM sync and hot-lead routing to the evidence trail, with a real workflow screenshot","es":"Portada de Captura de Leads Auditable en n8n: siete pasos desde la captura y el juicio de IA, pasando por la compuerta, la aprobación humana, el CRM y el enrutamiento de leads calientes, hasta el registro de evidencia, con una captura real del flujo"},
    tags: ["n8n","Claude API","Postgres","GoHighLevel"],
    problemTypes: ["Lead & Sales","Ops & Sync"],
    caseStudy: {"problem":{"en":"Inbound leads arrive from forms, Meta Lead Ads and email in different shapes, get duplicated, and reach a rep with no record of why they were scored or routed that way. With an AI in the loop, nobody can say what it saw or whether to trust it.","es":"Los leads entrantes llegan desde formularios, Meta Lead Ads y correo con formas distintas, se duplican y llegan al vendedor sin registro de por qué se puntuaron o enrutaron así. Con una IA en el medio, nadie puede decir qué vio ni si confiar en ella."},"approach":{"en":"Deterministic code does everything that has a right answer: it normalizes each channel, claims an idempotency key, scores against a configurable ICP and applies the decision gate. Claude only judges fit, returning a confidence and quotes that must appear verbatim in the lead's message; otherwise they are discarded and confidence is capped at 0.5. When the gate requires a person, an approve/reject email goes out and a timeout counts as not approved. Approved leads sync to the CRM (GoHighLevel or a mock), hot ones go to a rep by round-robin, the rep approves the drafted first message, and a JSON evidence file is written. Every step is logged to Postgres and any failure reaches a global error handler.","es":"El código determinístico hace todo lo que tiene una respuesta correcta: normaliza cada canal, reclama una clave de idempotencia, puntúa contra un ICP configurable y aplica la compuerta de decisión. Claude solo juzga el ajuste, devolviendo una confianza y citas que deben aparecer textualmente en el mensaje del lead; si no, se descartan y la confianza se limita a 0.5. Cuando la compuerta exige una persona, sale un correo de aprobar/rechazar y un timeout cuenta como no aprobado. Los leads aprobados se sincronizan al CRM (GoHighLevel o un mock), los calientes pasan a un vendedor por turnos, el vendedor aprueba el primer mensaje redactado y se escribe un archivo JSON de evidencia. Cada paso queda en Postgres y cualquier fallo llega a un manejador global de errores."},"result":{"en":"Verified locally on n8n 2.43.4 across the approved, rejected, automatic, invalid, prompt-injection, AI-failure and CRM-failure paths (a 9-lead smoke test), with 67 unit tests on the deterministic code. Not yet run with a live Claude key or the real GoHighLevel contract, and not used in production.","es":"Verificado en local con n8n 2.43.4 en las rutas aprobada, rechazada, automática, inválida, inyección de prompt, fallo de IA y fallo de CRM (una prueba de 9 leads), con 67 tests unitarios sobre el código determinístico. Aún no se ha probado con una key real de Claude ni con el contrato real de GoHighLevel, y no está en producción."}},
    gallery: [{"type":"image","src":"n8n-lead-intake.png","alt":{"en":"The Lead Intake workflow canvas in n8n: webhook, validation, idempotency, rule scoring and a Postgres log node after every step","es":"El canvas del flujo de captura de leads en n8n: webhook, validación, idempotencia, puntuación por reglas y un nodo de log en Postgres tras cada paso"}},{"type":"image","src":"n8n-lead-intake-2.png","alt":{"en":"Lead Intake workflow in n8n, part 2 of 5","es":"Flujo de captura de leads en n8n, parte 2 de 5"}},{"type":"image","src":"n8n-lead-intake-3.png","alt":{"en":"Lead Intake workflow in n8n, part 3 of 5","es":"Flujo de captura de leads en n8n, parte 3 de 5"}},{"type":"image","src":"n8n-lead-intake-4.png","alt":{"en":"Lead Intake workflow in n8n, part 4 of 5","es":"Flujo de captura de leads en n8n, parte 4 de 5"}},{"type":"image","src":"n8n-lead-intake-5.png","alt":{"en":"Lead Intake workflow in n8n, part 5 of 5","es":"Flujo de captura de leads en n8n, parte 5 de 5"}}],
  },
  {
    slug: "n8n-weekly-report",
    index: "A2",
    tool: "n8n",
    title: {"en":"Weekly Lead Report in n8n","es":"Reporte Semanal de Leads en n8n"},
    description: {"en":"A Monday report where the numbers come from SQL and the AI only writes the narrative over those exact figures. If the AI fails, the report still ships with a deterministic summary and says so.","es":"Un reporte de los lunes donde las cifras salen de SQL y la IA solo escribe la narrativa sobre esas cifras exactas. Si la IA falla, el reporte sale igual con un resumen determinístico y lo declara."},
    image: "n8n-weekly-report-cover.webp",
    imageAlt: {"en":"Cover card for the Weekly Lead Report in n8n: SQL figures, a Claude summary written from those numbers, a plain fallback if Claude fails, and weekly delivery, with a real workflow screenshot","es":"Portada del Reporte Semanal de Leads en n8n: cifras de SQL, un resumen de Claude escrito sobre esas cifras, un respaldo simple si Claude falla y envío semanal, con una captura real del flujo"},
    tags: ["n8n","Claude API","Postgres"],
    problemTypes: ["Ops & Sync","Data Extraction"],
    caseStudy: {"problem":{"en":"A weekly report written by an AI drifts from the data: totals get rounded, invented or quietly wrong, and nobody checks them.","es":"Un reporte semanal escrito por una IA se aleja de los datos: los totales se redondean, se inventan o quedan mal sin que nadie lo note."},"approach":{"en":"A Monday 08:00 cron or a manual webhook claims one idempotency key per ISO week, loads the figures with SQL over the lead outcomes and the execution log, and hands only those figures to Claude (or a mock) to write the narrative. If the AI call fails, a deterministic summary is sent instead and the email states that the narrative is not AI-written.","es":"Un cron de los lunes a las 08:00 o un webhook manual reclama una clave de idempotencia por semana ISO, carga las cifras con SQL sobre los resultados de leads y el log de ejecución, y entrega solo esas cifras a Claude (o a un mock) para que escriba la narrativa. Si la llamada a la IA falla, se envía un resumen determinístico y el correo aclara que la narrativa no fue escrita por IA."},"result":{"en":"Verified locally through the manual trigger, including the AI-failure path and a repeated send that is skipped as already sent. The Monday cron itself has not been waited out.","es":"Verificado en local mediante el disparador manual, incluyendo la ruta de fallo de IA y un reenvío que se omite por ya enviado. El cron del lunes en sí no se esperó."}},
    gallery: [{"type":"image","src":"n8n-weekly-report.png","alt":{"en":"The Weekly Lead Report workflow in n8n: schedule and manual trigger, idempotency claim, metrics query and an AI or mock branch","es":"El flujo del reporte semanal en n8n: disparador programado y manual, reclamo de idempotencia, consulta de métricas y una rama de IA o mock"}},{"type":"image","src":"n8n-weekly-report-2.png","alt":{"en":"Weekly Lead Report workflow in n8n, part 2 of 3","es":"Flujo del reporte semanal en n8n, parte 2 de 3"}},{"type":"image","src":"n8n-weekly-report-3.png","alt":{"en":"Weekly Lead Report workflow in n8n, part 3 of 3","es":"Flujo del reporte semanal en n8n, parte 3 de 3"}}],
  },
  {
    slug: "n8n-lead-revival",
    index: "A3",
    tool: "n8n",
    title: {"en":"Lead Revival in n8n","es":"Reactivación de Leads en n8n"},
    description: {"en":"A three-workflow sequence that wakes up inactive leads without sending anything unapproved: a person approves each batch, every send re-checks its own guards, and an opt-out always wins.","es":"Una secuencia de tres flujos que reactiva leads inactivos sin enviar nada sin aprobación: una persona aprueba cada lote, cada envío vuelve a verificar sus propias guardas y una baja siempre gana."},
    image: "n8n-lead-revival-cover.webp",
    imageAlt: {"en":"Cover card for the Lead Revival system in n8n: daily run, batch approval, send touch, opt-out, handle reply and a booking link sent only after the owner approves, with a real workflow screenshot","es":"Portada del sistema de Reactivación de Leads en n8n: corrida diaria, aprobación del lote, envío del toque, bajas, manejo de respuestas y un enlace de reserva que solo sale tras la aprobación del dueño, con una captura real del flujo"},
    tags: ["n8n","Claude API","Postgres","GoHighLevel"],
    problemTypes: ["Lead & Sales","Ops & Sync"],
    caseStudy: {"problem":{"en":"Re-contacting old leads is risky: duplicates get messaged twice, people who opted out get a text, and an AI-written message can promise a price or paste a link nobody approved.","es":"Volver a contactar leads antiguos es riesgoso: los duplicados reciben dos mensajes, quienes se dieron de baja reciben un texto, y un mensaje escrito por IA puede prometer un precio o pegar un enlace que nadie aprobó."},"approach":{"en":"Daily Run selects candidates in SQL and then in code, dropping invalid, unsubscribed and duplicate contacts and anyone already in a sequence, with follow-ups first and a cap per run. One email asks the owner to approve the whole batch; without an approved batch nothing leaves. Send Touch does not trust its caller: it re-checks batch approval, the opt-out list, contact status and touch order at send time, and checks the drafted message in code (unsubscribe footer, no URLs, no price or guarantee promises, no long messages). Handle Reply detects opt-outs before any AI runs, then classifies the reply and routes it by fixed rules; the owner approves any booking and the code, not the model, inserts the booking link. Up to three touches, spaced days apart.","es":"Daily Run selecciona candidatos en SQL y luego en código, descartando contactos inválidos, dados de baja y duplicados, y a quien ya está en una secuencia, con los seguimientos primero y un tope por corrida. Un correo pide al dueño aprobar el lote completo; sin lote aprobado no sale nada. Send Touch no confía en quien lo llama: vuelve a verificar la aprobación del lote, la lista de bajas, el estado del contacto y el orden de los toques al momento de enviar, y revisa el mensaje en código (pie de baja, sin URLs, sin promesas de precio ni garantía, sin mensajes largos). Handle Reply detecta las bajas antes de que corra cualquier IA, luego clasifica la respuesta y la enruta con reglas fijas; el dueño aprueba cualquier agendamiento y es el código, no el modelo, quien inserta el enlace de booking. Hasta tres toques, espaciados por días."},"result":{"en":"Verified locally on 25 synthetic contacts: a poisoned history was blocked and flagged for review with nothing sent; forged tokens, pending batches, opt-outs by email and by phone, out-of-order and repeated touches were all refused; and a concurrent run returned a 200 duplicate. Not verified: the real GoHighLevel contact, messaging and webhook contracts, a real SMS, or quiet hours.","es":"Verificado en local con 25 contactos sintéticos: un historial con inyección quedó bloqueado y marcado para revisión sin enviar nada; tokens falsos, lotes pendientes, bajas por correo y por teléfono, toques fuera de orden y repetidos fueron rechazados; y una corrida concurrente devolvió un 200 duplicado. No verificado: los contratos reales de GoHighLevel (contactos, mensajes y webhook), un SMS real ni los horarios de silencio."}},
    gallery: [{"type":"image","src":"n8n-lead-revival.png","alt":{"en":"The Revival Daily Run workflow in n8n: schedule and manual trigger, idempotency claim, suppression list and candidate selection","es":"El flujo Revival Daily Run en n8n: disparador programado y manual, reclamo de idempotencia, lista de bajas y selección de candidatos"}},{"type":"image","src":"n8n-lead-revival-2.png","alt":{"en":"Revival Daily Run workflow in n8n, second half: batch approval and one dispatch per lead","es":"Flujo Revival Daily Run en n8n, segunda parte: aprobación del lote y un envío por lead"}},{"type":"image","src":"n8n-lead-revival-3.png","alt":{"en":"Revival Send Touch workflow in n8n: the guards re-checked at send time","es":"Flujo Revival Send Touch en n8n: las guardas que se vuelven a verificar al enviar"}},{"type":"image","src":"n8n-lead-revival-4.png","alt":{"en":"Revival Handle Reply workflow in n8n: booking approval and the send or decline outcomes","es":"Flujo Revival Handle Reply en n8n: aprobación del agendamiento y los resultados de envío o rechazo"}}],
  },
  {
    slug: "n8n-sms-qualifier",
    index: "A4",
    tool: "n8n",
    title: {"en":"AI SMS Lead Qualifier in n8n","es":"Calificador de Leads por SMS con IA en n8n"},
    description: {"en":"A conversational SMS flow that takes a lead from 'replied' to 'booked', and hands off to a person when it should. Opt-outs are caught before any AI runs, each contact is locked so two messages never run at once, and Claude only judges what the lead wrote.","es":"Un flujo conversacional por SMS que lleva a un lead de 'respondió' a 'cita agendada', y pasa a una persona cuando hace falta. Las bajas se detectan antes de que corra cualquier IA, cada contacto se bloquea para que dos mensajes nunca corran a la vez, y Claude solo juzga lo que escribió el lead."},
    image: "n8n-sms-qualifier-cover.webp",
    imageAlt: {"en":"Cover card for the AI SMS Lead Qualifier in n8n: per-contact lock, opt-out check, retry with backoff and a log of every step, with a real workflow screenshot and the note that Claude qualifies and books in GoHighLevel","es":"Portada del Calificador de Leads por SMS con IA en n8n: bloqueo por contacto, verificación de bajas, reintentos con backoff y registro de cada paso, con una captura real del flujo y la nota de que Claude califica y agenda en GoHighLevel"},
    tags: ["n8n","Claude API","GoHighLevel","Postgres"],
    problemTypes: ["Lead & Sales","Ops & Sync"],
    caseStudy: {"problem":{"en":"Answering every inbound text and booking by hand does not scale, and a naive AI bot is worse: it can text someone who opted out, double-book a slot, or be talked into quoting a price.","es":"Responder cada mensaje entrante y agendar a mano no escala, y un bot de IA ingenuo es peor: puede escribirle a alguien que se dio de baja, agendar dos veces el mismo horario o dejarse convencer de dar un precio."},"approach":{"en":"Four workflows share one rule: code decides, Claude advises. Inbound Message de-duplicates by message id, checks for an opt-out with a plain pattern before any AI runs (and tags the contact do-not-contact in GoHighLevel), and takes a per-contact lock. Claude then extracts the lead's answers with verbatim evidence and proposes the next question, treating the history and the lead's text as untrusted data. Code validates the result (valid JSON, no links, no prices, short enough, an allowed action) and a confidence gate sends unsure or long conversations to a person by email. Booking offers a few free slots in the lead's timezone and retries a taken slot a limited number of times before handing off. Send Message and Stale & Queue handle delivery timing and follow-ups on silent conversations. Every step is logged to Postgres, with retries and backoff on external calls.","es":"Cuatro flujos comparten una regla: el código decide, Claude aconseja. Inbound Message desduplica por id de mensaje, verifica una baja con un patrón simple antes de que corra cualquier IA (y marca al contacto como no contactar en GoHighLevel), y toma un bloqueo por contacto. Después Claude extrae las respuestas del lead con evidencia textual y propone la siguiente pregunta, tratando el historial y el texto del lead como datos no confiables. El código valida el resultado (JSON válido, sin enlaces, sin precios, suficientemente corto, una acción permitida) y una compuerta de confianza manda a una persona, por correo, las conversaciones dudosas o largas. Booking ofrece unos horarios libres en la zona horaria del lead y reintenta un horario ocupado un número limitado de veces antes de pasar a una persona. Send Message y Stale & Queue manejan el momento de envío y el seguimiento de conversaciones en silencio. Cada paso queda registrado en Postgres, con reintentos y backoff en las llamadas externas."},"result":{"en":"Verified locally in mock mode on synthetic data: a 34-check smoke test passes, covering the spec cases for opt-outs, duplicate messages, double bookings, prompt injection and AI downtime with a human fallback. Not verified: live GoHighLevel (the inbound webhook, Conversations, Calendars and tag contracts), real Claude calls, or real SMS delivery. It is not used in production.","es":"Verificado en local en modo mock con datos sintéticos: pasa una prueba de 34 comprobaciones que cubre los casos de la especificación de bajas, mensajes duplicados, doble agendamiento, inyección de prompt y caída de la IA con respaldo humano. No verificado: GoHighLevel en vivo (el webhook entrante, Conversations, Calendars y las etiquetas), llamadas reales a Claude ni el envío real de SMS. No está en producción."}},
    gallery: [{"type":"image","src":"n8n-sms-qualifier-1.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (inbound message, part 1 of 4)","es":"Flujo del Calificador de Leads por SMS en n8n (mensaje entrante, parte 1 de 4)"}},{"type":"image","src":"n8n-sms-qualifier-2.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (inbound message, part 2 of 4)","es":"Flujo del Calificador de Leads por SMS en n8n (mensaje entrante, parte 2 de 4)"}},{"type":"image","src":"n8n-sms-qualifier-3.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (inbound message, part 3 of 4)","es":"Flujo del Calificador de Leads por SMS en n8n (mensaje entrante, parte 3 de 4)"}},{"type":"image","src":"n8n-sms-qualifier-4.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (inbound message, part 4 of 4)","es":"Flujo del Calificador de Leads por SMS en n8n (mensaje entrante, parte 4 de 4)"}},{"type":"image","src":"n8n-sms-qualifier-5.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (booking workflow)","es":"Flujo del Calificador de Leads por SMS en n8n (flujo de agendamiento)"}},{"type":"image","src":"n8n-sms-qualifier-6.webp","alt":{"en":"AI SMS Lead Qualifier workflow in n8n (a successful test execution)","es":"Flujo del Calificador de Leads por SMS en n8n (una ejecución de prueba exitosa)"}}],
  },
  {
    slug: "n8n-support-reply",
    index: "A5",
    tool: "n8n",
    title: {"en":"Support Reply Agent (RAG) in n8n","es":"Agente de Respuestas de Soporte (RAG) en n8n"},
    description: {"en":"Answers support emails from a knowledge base, with the source cited. Anything the knowledge base does not cover, anything sensitive and anything that asks for an action on an account goes to a person.","es":"Responde correos de soporte desde una base de conocimiento, citando la fuente. Todo lo que la base no cubre, todo lo sensible y todo lo que pide una acción sobre una cuenta pasa a una persona."},
    image: "n8n-support-reply-cover.webp",
    imageAlt: {"en":"Cover card for the Support Reply Agent (RAG) in n8n: Claude drafts only from cited sources, every number and link is verified, legal, fraud and privacy go to a human, and a human approves when unsure, with a real workflow screenshot","es":"Portada del Agente de Respuestas de Soporte (RAG) en n8n: Claude redacta solo desde fuentes citadas, cada número y enlace se verifica, lo legal, el fraude y la privacidad pasan a una persona, y una persona aprueba cuando hay duda, con una captura real del flujo"},
    tags: ["n8n","Claude API","pgvector","Postgres"],
    problemTypes: ["Knowledge & Search","Ops & Sync"],
    caseStudy: {"problem":{"en":"A support bot that answers from memory invents policies, quotes numbers that are not in the documentation and replies to people who needed a human: a legal threat, a chargeback, an angry customer.","es":"Un bot de soporte que responde de memoria inventa políticas, cita números que no están en la documentación y le responde a personas que necesitaban a un humano: una amenaza legal, un contracargo, un cliente molesto."},"approach":{"en":"Code runs the hard rules first: legal threats, chargebacks, fraud, health and privacy always go to a person, and prompt-injection attempts are flagged. Claude then triages (is it support, what about, is the customer angry, do they want an action done) and actions or angry customers go to a person with no draft. The question is embedded and the four closest passages are found with pgvector. Claude drafts the reply only from those passages and cites them, and code checks that every number, link and email address in the reply appears in the cited text; a reply that adds anything of its own is rejected. A gate sends the reply by itself only when similarity and confidence are high and nothing is flagged; otherwise a person gets the draft with its sources to approve or reject, and no answer found means escalation with no draft. A second workflow loads documents into the knowledge base idempotently. Every step is logged and every failure raises an alert.","es":"El código aplica primero las reglas duras: amenazas legales, contracargos, fraude, salud y privacidad siempre pasan a una persona, y los intentos de inyección de prompt se marcan. Luego Claude hace el triaje (si es soporte, de qué trata, si el cliente está molesto, si pide que se haga una acción) y las acciones o los clientes molestos pasan a una persona sin borrador. La pregunta se convierte en embedding y se buscan los cuatro pasajes más cercanos con pgvector. Claude redacta la respuesta solo desde esos pasajes y los cita, y el código comprueba que cada número, enlace y correo de la respuesta aparezca en el texto citado; una respuesta que agrega algo propio se rechaza. Una compuerta envía la respuesta sola únicamente cuando la similitud y la confianza son altas y nada está marcado; si no, una persona recibe el borrador con sus fuentes para aprobarlo o rechazarlo, y si no hay respuesta se escala sin borrador. Un segundo flujo carga documentos a la base de conocimiento de forma idempotente. Cada paso se registra y cada fallo genera una alerta."},"result":{"en":"Verified locally in mock mode on synthetic data: 31 end-to-end checks pass, and a 30-ticket evaluation of the real workflow produced 0 wrong automatic replies, with all 11 unanswerable tickets handled safely and 13 of 19 answerable ones answered automatically and correctly (the other 6 went to a person). Those numbers describe the pipeline and its safety gates, not a real model: local embeddings match words, not meaning. Not verified: live Claude calls, a real embeddings provider and the Gmail API. Looking up a specific order needs an integration that does not exist yet.","es":"Verificado en local en modo mock con datos sintéticos: pasan 31 comprobaciones de extremo a extremo, y una evaluación de 30 tickets sobre el flujo real dio 0 respuestas automáticas incorrectas, con los 11 tickets sin respuesta manejados de forma segura y 13 de 19 respondibles contestados automáticamente y bien (los otros 6 pasaron a una persona). Esas cifras describen el pipeline y sus compuertas de seguridad, no un modelo real: los embeddings locales comparan palabras, no significado. No verificado: llamadas reales a Claude, un proveedor real de embeddings ni la API de Gmail. Consultar un pedido concreto necesita una integración que todavía no existe."}},
    gallery: [{"type":"image","src":"n8n-support-reply-1.webp","alt":{"en":"Support Reply Agent workflow in n8n (ticket agent, part 1 of 4)","es":"Flujo del Agente de Respuestas de Soporte en n8n (agente de tickets, parte 1 de 4)"}},{"type":"image","src":"n8n-support-reply-2.webp","alt":{"en":"Support Reply Agent workflow in n8n (ticket agent, part 2 of 4)","es":"Flujo del Agente de Respuestas de Soporte en n8n (agente de tickets, parte 2 de 4)"}},{"type":"image","src":"n8n-support-reply-3.webp","alt":{"en":"Support Reply Agent workflow in n8n (ticket agent, part 3 of 4)","es":"Flujo del Agente de Respuestas de Soporte en n8n (agente de tickets, parte 3 de 4)"}},{"type":"image","src":"n8n-support-reply-4.webp","alt":{"en":"Support Reply Agent workflow in n8n (ticket agent, part 4 of 4)","es":"Flujo del Agente de Respuestas de Soporte en n8n (agente de tickets, parte 4 de 4)"}},{"type":"image","src":"n8n-support-reply-5.webp","alt":{"en":"Support Reply Agent workflow in n8n (knowledge-base ingest)","es":"Flujo del Agente de Respuestas de Soporte en n8n (carga de la base de conocimiento)"}},{"type":"image","src":"n8n-support-reply-6.webp","alt":{"en":"Support Reply Agent workflow in n8n (a successful test execution)","es":"Flujo del Agente de Respuestas de Soporte en n8n (una ejecución de prueba exitosa)"}}],
  },
  {
    slug: "n8n-error-handler",
    index: "A6",
    tool: "n8n",
    title: {"en":"Global Error Handler in n8n","es":"Manejador Global de Errores en n8n"},
    description: {"en":"The safety net the other workflows share: any failure is logged to Postgres and the owner is alerted by email, so nothing fails quietly.","es":"La red de seguridad que comparten los demás flujos: cualquier fallo se registra en Postgres y se alerta al dueño por correo, para que nada falle en silencio."},
    image: "n8n-error-handler-cover.webp",
    imageAlt: {"en":"Cover card for the Global Error Handler in n8n: catch any failed workflow, log it to Postgres and email the owner, with a real workflow screenshot","es":"Portada del Manejador Global de Errores en n8n: captura cualquier flujo fallido, lo registra en Postgres y avisa al dueño por correo, con una captura real del flujo"},
    tags: ["n8n","Postgres"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {"problem":{"en":"In automations the worst failure is the silent one: a CRM call that stops working and nobody finds out until leads are missing.","es":"En las automatizaciones el peor fallo es el silencioso: una llamada al CRM que deja de funcionar y nadie se entera hasta que faltan leads."},"approach":{"en":"One dedicated workflow with an Error Trigger writes a workflow_error row to the execution log and emails the owner. The other workflows add idempotency keys, retries with backoff only for network, 429 and 5xx errors (a client 4xx is not retried), and one log line per step.","es":"Un flujo dedicado con un Error Trigger escribe una fila workflow_error en el log de ejecución y envía un correo al dueño. Los demás flujos suman claves de idempotencia, reintentos con backoff solo para errores de red, 429 y 5xx (un 4xx del cliente no se reintenta) y una línea de log por paso."},"result":{"en":"Verified locally with a real CRM failure: it produced the workflow_error row and the alert email. Backoff waits measured 1, 2 and 6.2 seconds across four attempts, and a 401 was tried once.","es":"Verificado en local con un fallo real del CRM: produjo la fila workflow_error y el correo de alerta. Las esperas del backoff midieron 1, 2 y 6.2 segundos en cuatro intentos, y un 401 se intentó una sola vez."}},
    gallery: [{"type":"image","src":"n8n-error-handler.png","alt":{"en":"The Global Error Handler workflow in n8n: an Error Trigger that logs a workflow_error row and emails the owner","es":"El flujo Global Error Handler en n8n: un Error Trigger que registra una fila workflow_error y envía un correo al dueño"}}],
  },
  {
    slug: "ceo-inbox",
    index: "A7",
    tool: "zapier",
    title: {
      en: "CEO Inbox Automation: $800/mo Recovered",
      es: "Automatización de Inbox para CEO: $800/mes Recuperados",
    },
    description: {
      en: "An executive was spending hours a week just sorting through email before getting to anything that mattered. This classifies and prioritizes messages automatically, drafting responses for the routine ones and surfacing the rest, recovering roughly $800/month in previously missed follow-ups.",
      es: "Un ejecutivo pasaba horas a la semana solo organizando correos antes de llegar a algo que realmente importaba. Esto clasifica y prioriza mensajes automáticamente, redactando respuestas para los casos rutinarios y mostrando el resto, recuperando cerca de $800 al mes en seguimientos que antes se perdían.",
    },
    image: "ceo-inbox.png",
    imageAlt: {
      en: "CEO inbox automation workflow showing a new email triggering AI analysis and branching into urgent, spam, client, and internal paths",
      es: "Flujo de automatización del inbox de CEO mostrando un correo nuevo activando análisis con IA y ramificándose en rutas de urgente, spam, cliente e interno",
    },
    tags: ["Zapier", "Gmail", "Slack"],
    problemTypes: ["Ops & Sync", "Lead & Sales"],
    caseStudy: {
      problem: {
        en: "A high-volume inbox meant real opportunities were getting buried under routine messages, and manually triaging every email cost more time than it saved.",
        es: "Un inbox de alto volumen significaba que oportunidades reales quedaban enterradas bajo mensajes rutinarios, y clasificar cada correo manualmente costaba más tiempo del que ahorraba.",
      },
      approach: {
        en: "An automation layer prioritizes messages by what actually needs a response and drafts replies for the routine cases, while surfacing the rest. Deterministic rules handle sorting; the model only drafts language.",
        es: "Una capa de automatización prioriza los mensajes según lo que realmente necesita respuesta y redacta réplicas para los casos rutinarios, mientras muestra el resto. Reglas determinísticas manejan la clasificación; el modelo solo redacta el lenguaje.",
      },
      result: {
        en: "Roughly $800 a month in previously missed follow-ups recovered, with response time on real opportunities cut from days to hours.",
        es: "Cerca de $800 al mes en seguimientos que antes se perdían ahora se recuperan, con el tiempo de respuesta en oportunidades reales reducido de días a horas.",
      },
    },
  },
  {
    slug: "langgraph-rag",
    index: "14",
    title: {
      en: "LangGraph RAG",
      es: "LangGraph RAG",
    },
    description: {
      en: "A knowledge assistant over a fictional microgrid company's internal documents, orchestrated as a LangGraph StateGraph: retrieve → generate → verify. The verify node independently checks the drafted answer against the retrieved sources and marks it 'not found' if it isn't grounded, rather than letting an ungrounded answer through.",
      es: "Un asistente de conocimiento sobre los documentos internos de una empresa ficticia de microrredes, orquestado como un StateGraph de LangGraph: recuperar → generar → verificar. El nodo de verificación revisa de forma independiente la respuesta redactada contra las fuentes recuperadas y la marca como 'no encontrada' si no está respaldada, en vez de dejar pasar una respuesta sin fundamento.",
    },
    image: "langgraph-rag.png",
    imageAlt: {
      en: "LangGraph RAG interface showing a three-node retrieve-generate-verify execution trace, a grounded answer with source citations, and the retrieved source chunks",
      es: "Interfaz de LangGraph RAG mostrando la traza de ejecución de tres nodos recuperar-generar-verificar, una respuesta respaldada con citas de fuente y los fragmentos de fuente recuperados",
    },
    tags: ["LangGraph", "Claude API", "Supabase"],
    problemTypes: ["Knowledge & Search"],
    caseStudy: {
      problem: {
        en: "The sibling Internal Knowledge Assistant proved a manual RAG loop could stay honest, but as a pipeline grows past a straight line (extra steps, branches, retries), hand-threading state through a chain of function calls gets brittle fast.",
        es: "El Asistente de Conocimiento Interno hermano demostró que un loop de RAG manual podía mantenerse honesto, pero conforme un pipeline crece más allá de una línea recta (pasos extra, ramas, reintentos), ir hilando el estado a mano a través de una cadena de funciones se vuelve frágil rápido.",
      },
      approach: {
        en: "Rebuilt the same retrieve → generate → verify pipeline as an explicit LangGraph StateGraph, with a second, independent Claude call in the verify node that checks the draft against the original retrieved chunks (never against the generate node's own reasoning) and can override the answer to 'not found' outright.",
        es: "Se reconstruyó el mismo pipeline recuperar → generar → verificar como un StateGraph explícito de LangGraph, con una segunda llamada independiente a Claude en el nodo de verificación que revisa el borrador contra los fragmentos originales recuperados (nunca contra el razonamiento propio del nodo de generación) y puede anular la respuesta a 'no encontrada' directamente.",
      },
      result: {
        en: "Every claim in a delivered answer is traceable to a retrieved passage, the execution trace streams live per node with no extra bookkeeping, and adding a step to the pipeline is a graph edit instead of a rewrite.",
        es: "Cada afirmación en una respuesta entregada es rastreable a un fragmento recuperado, la traza de ejecución se transmite en vivo por cada nodo sin contabilidad extra, y agregar un paso al pipeline es editar el grafo en vez de reescribir todo.",
      },
    },
    demoHref: "https://portfolio-langgraph-rag.vercel.app",
  },
  {
    slug: "multi-agent-research",
    index: "15",
    title: {
      en: "Multi-Agent Research System",
      es: "Multi-Agent Research System",
    },
    description: {
      en: "Three specialized agents (an Investigador, a Redactor, and a Revisor) coordinate sequentially over a closed corpus of fictional internal documents. The Revisor never discards a questionable claim silently: every unsupported claim it finds is flagged and shown alongside its reasoning.",
      es: "Tres agentes especializados (un Investigador, un Redactor y un Revisor) coordinan de forma secuencial sobre un corpus cerrado de documentos internos ficticios. El Revisor nunca descarta en silencio una afirmación cuestionable: cada afirmación sin respaldo que encuentra queda marcada y se muestra junto a su razonamiento.",
    },
    image: "multi-agent-research.png",
    imageAlt: {
      en: "Multi-Agent Research System interface showing the sequential Investigador, Redactor, and Revisor pipeline with a claim-by-claim supported/unsupported review",
      es: "Interfaz de Multi-Agent Research System mostrando el pipeline secuencial de Investigador, Redactor y Revisor con una revisión afirmación por afirmación de soportado o no soportado",
    },
    tags: ["Claude API", "Multi-Agent", "Next.js"],
    problemTypes: ["Knowledge & Search"],
    caseStudy: {
      problem: {
        en: "A single agent asked to research, write, and self-check its own report tends to rationalize its own claims. Self-review is a weaker guarantee than an independent pass.",
        es: "Un solo agente al que se le pide investigar, redactar y autorrevisar su propio informe tiende a racionalizar sus propias afirmaciones. La autorrevisión es una garantía más débil que una revisión independiente.",
      },
      approach: {
        en: "Split the job across three agents with no shared context: an Investigador that grounds every finding in a verbatim quote, a Redactor that writes a summary from those findings alone, and a Revisor that checks the summary claim-by-claim against the original findings (never against the Redactor's reasoning).",
        es: "Se dividió el trabajo entre tres agentes sin contexto compartido: un Investigador que respalda cada hallazgo en una cita textual, un Redactor que escribe un resumen solo a partir de esos hallazgos, y un Revisor que revisa el resumen afirmación por afirmación contra los hallazgos originales (nunca contra el razonamiento del Redactor).",
      },
      result: {
        en: "Unsupported claims are never silently dropped. The Revisor's claim-by-claim panel shows every claim it extracted, each flagged supported or unsupported with its reasoning, next to the summary that contains it.",
        es: "Las afirmaciones sin respaldo nunca se descartan en silencio. El panel de revisión afirmación por afirmación del Revisor muestra cada afirmación que extrajo, marcada como soportada o no soportada con su razonamiento, junto al resumen que la contiene.",
      },
    },
    demoHref: "https://portfolio-multi-agent-research.vercel.app",
  },
  {
    slug: "hermes-mini",
    index: "16",
    title: {
      en: "Hermes Mini — Weekly Executive Report Agent",
      es: "Hermes Mini — Agente de Reporte Ejecutivo Semanal",
    },
    description: {
      en: "LLMs are unreliable at arithmetic over many rows and will happily \"compute\" a plausible but wrong total. This report generator never lets Claude touch the numbers: deterministic code computes every week-over-week metric, and Claude only narrates, prioritizes, and recommends on top of the finished figures.",
      es: "Los LLMs no son confiables haciendo aritmética sobre muchas filas y felizmente \"calculan\" un total plausible pero incorrecto. Este generador de reportes nunca deja que Claude toque los números: código determinístico calcula cada métrica semana a semana, y Claude solo narra, prioriza y recomienda sobre las cifras ya calculadas.",
    },
    image: "hermes-mini.png",
    imageAlt: {
      en: "Hermes Mini executive dashboard showing KPI tiles, a severity-coded alert, and numbered recommendations generated from pre-computed metrics",
      es: "Dashboard ejecutivo de Hermes Mini mostrando tarjetas de KPI, una alerta codificada por severidad y recomendaciones numeradas generadas a partir de métricas precalculadas",
    },
    tags: ["Claude API", "Next.js", "Zod"],
    problemTypes: ["Ops & Sync"],
    caseStudy: {
      problem: {
        en: "Asking an LLM to both compute and summarize weekly business metrics risks a fluent report built on arithmetic the model silently got wrong — with no way to tell the real numbers from the hallucinated ones.",
        es: "Pedirle a un LLM que calcule y resuma a la vez las métricas semanales del negocio arriesga un reporte fluido construido sobre aritmética que el modelo se equivocó en silencio — sin forma de distinguir los números reales de los inventados.",
      },
      approach: {
        en: "Plain TypeScript computes every metric (revenue, lead volume, conversion by channel, stale accounts) before Claude ever sees the data. Only the finished numbers are handed to the model, forced through a single tool call with a strict schema, then validated at runtime with zod before reaching the UI — Claude narrates and prioritizes, it never recomputes or invents a figure.",
        es: "TypeScript puro calcula cada métrica (ingresos, volumen de leads, conversión por canal, cuentas inactivas) antes de que Claude vea el dato. Solo las cifras terminadas se le entregan al modelo, forzadas a través de una única llamada a herramienta con un esquema estricto, y luego validadas en tiempo de ejecución con zod antes de llegar a la interfaz — Claude narra y prioriza, nunca recalcula ni inventa una cifra.",
      },
      result: {
        en: "Every KPI on the dashboard is traceable to deterministic code, not the model's word for it, while the narrative and recommendations still read as sharp, specific executive commentary grounded in the real per-channel numbers.",
        es: "Cada KPI del dashboard es rastreable a código determinístico, no a la palabra del modelo, mientras la narrativa y las recomendaciones siguen leyéndose como comentario ejecutivo agudo y específico, fundamentado en los números reales por canal.",
      },
    },
    demoHref: "https://portfolio-hermes-mini.vercel.app",
  },
];
