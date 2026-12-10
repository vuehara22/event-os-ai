export const DAY = 86_400_000;
export const today = () => new Date().toISOString().slice(0, 10);
export function offset(date: string, days: number) {
  return new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
}
export function validDate(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    offset(date, 0) === date
  );
}
export const collections = [
  "Romantic Garden",
  "French Château",
  "Italian Elegance",
  "Tropical Chic",
  "Ivory & Gold",
  "Coastal Wedding",
  "Modern Minimalism",
  "Vintage Romance",
  "Bohemian Luxury",
  "Blush Collection",
  "Black Tie",
  "Corporate Elegance",
];
export const images = [
  "table",
  "garden",
  "floral",
  "glass",
  "linen",
  "romance",
];
const families = [
  ["Silla Tiffany", "Sillas", "Madera", 240, 185],
  ["Plato Lumière", "Vajilla", "Porcelana", 420, 58],
  ["Copa Étoile", "Cristalería", "Cristal", 380, 45],
  ["Cubierto Versailles", "Cubiertos", "Acero", 420, 62],
  ["Mantel Belle", "Mantelería", "Lino", 105, 330],
  ["Mesa Toscana", "Mesas", "Madera", 42, 1450],
  ["Sillón Margot", "Lounge", "Terciopelo", 18, 1500],
  ["Arco Camille", "Decoración", "Metal", 8, 2600],
  ["Candelabro Alba", "Iluminación", "Latón", 54, 320],
  ["Carpa Riviera", "Carpas", "Lona", 6, 9800],
  ["Barra Épure", "Barras", "Madera", 12, 2200],
  ["Altavoz Studio", "Audiovisual", "Aluminio", 16, 1300],
] as const;
export interface Product {
  id: string;
  name: string;
  category: string;
  material: string;
  color: string;
  collection: string;
  stock: number;
  price: number;
  cost: number;
  image: string;
  warehouse: string;
}
export interface Line {
  product: string;
  qty: number;
  unit: number;
}
export interface Quote {
  id: string;
  name: string;
  customer: string;
  date: string;
  guests: number;
  lines: Line[];
  status: "Borrador" | "Enviada" | "Aprobada" | "Convertida";
  transport: number;
  setup: number;
  tax: number;
  discount: number;
  branch: string;
}
export const stages = [
  "Confirmado",
  "En preparación",
  "Preparado",
  "Cargado",
  "Entregado",
  "Retiro",
  "Inspección",
  "Limpieza",
  "Cerrado",
] as const;
export type Stage = (typeof stages)[number];
export interface Event {
  id: string;
  quote: string;
  name: string;
  customer: string;
  date: string;
  guests: number;
  branch: string;
  stage: Stage;
  lines: Line[];
  revenue: number;
  cost: number;
  staff: string;
  vehicle: string;
  picked?: Record<string, number>;
}
export interface Incident {
  id: string;
  event: string;
  product: string;
  missing: number;
  damaged: number;
  amount: number;
}
export interface Approval {
  id: string;
  kind: "damage" | "purchase";
  title: string;
  ref: string;
  qty: number;
  amount: number;
  status: "Pendiente" | "Aprobada" | "Rechazada" | "Recibida";
}
export interface Movement {
  id: string;
  product: string;
  delta: number;
  note: string;
}
export interface Lead {
  id: string;
  name: string;
  body: string;
  stage: string;
}
export interface Entry {
  id: string;
  title: string;
  date: string;
}
export interface State {
  tenant: string;
  products: Product[];
  quotes: Quote[];
  events: Event[];
  incidents: Incident[];
  approvals: Approval[];
  movements: Movement[];
  leads: Lead[];
  audit: Entry[];
  favorites: string[];
  absence: string[];
}
export const branches = ["Playa del Carmen", "Tulum", "Cancún"];
export const warehouses = ["Depósito Riviera", "Depósito Norte"];
export const staff = Array.from({ length: 35 }, (_, i) => ({
  id: "EMP-" + (i + 1),
  name: `${["Elena", "Mateo", "Lucía", "Daniel", "Mariana", "Andrés", "Camila"][i % 7]} ${["Soler", "Reyes", "Campos", "Vega", "Luna"][Math.floor(i / 7)]}`,
  team: [
    "Depósito",
    "Logística",
    "Montaje",
    "Ventas",
    "Diseño",
    "Limpieza",
    "Administración",
  ][i % 7],
}));
export const vehicles = [
  "Mercedes Sprinter · 01",
  "Ford Transit · 02",
  "Renault Master · 03",
  "Nissan NP300 · 04",
  "Toyota Hiace · 05",
  "Volkswagen Crafter · 06",
];
export const uid = () => globalThis.crypto.randomUUID();
export const money = (cents: number, lang = "es-MX", currency = "MXN") =>
  new Intl.NumberFormat(lang, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(cents / 100);
export function quoteTotal(q: Quote) {
  const subtotal =
    q.lines.reduce((sum, l) => sum + l.qty * l.unit, 0) + q.transport + q.setup;
  const discounted = subtotal - Math.round((subtotal * q.discount) / 100);
  return discounted + Math.round((discounted * q.tax) / 100);
}
export function available(
  s: State,
  id: string,
  start: string,
  end = start,
  exclude = "",
) {
  if (!validDate(start) || !validDate(end) || start > end) return 0;
  const p = s.products.find((p) => p.id === id);
  if (!p) return 0;
  const physical =
    p.stock +
    s.movements
      .filter((m) => m.product === id)
      .reduce((n, m) => n + m.delta, 0);
  const blocked = s.incidents
    .filter((m) => m.product === id)
    .reduce((n, m) => n + m.missing + m.damaged, 0);
  const changes = new Map<string, number>();
  const first = offset(start, -1),
    last = offset(end, 2);
  for (const e of s.events) {
    if (e.id === exclude || e.stage === "Cerrado") continue;
    const from = offset(e.date, -1),
      scheduledEnd = offset(e.date, 2);
    const operational = !["Confirmado", "En preparación", "Preparado"].includes(
      e.stage,
    );
    const to =
      operational && scheduledEnd < today() && scheduledEnd < last
        ? last
        : scheduledEnd;
    if (from > last || to < first) continue;
    const qty =
      e.lines.filter((l) => l.product === id).reduce((n, l) => n + l.qty, 0) -
      s.incidents
        .filter((m) => m.event === e.id && m.product === id)
        .reduce((n, m) => n + m.missing + m.damaged, 0);
    const entry = from < first ? first : from,
      exit = offset(to, 1);
    changes.set(entry, (changes.get(entry) ?? 0) + qty);
    changes.set(exit, (changes.get(exit) ?? 0) - qty);
  }
  let current = 0,
    peak = 0;
  for (const key of [...changes.keys()].sort()) {
    current += changes.get(key)!;
    peak = Math.max(current, peak);
  }
  return Math.max(0, physical - blocked - peak);
}
export function log(s: State, title: string): State {
  return {
    ...s,
    audit: [{ id: uid(), title, date: new Date().toISOString() }, ...s.audit],
  };
}
export function convert(s: State, id: string): State {
  if (s.events.some((e) => e.quote === id)) return s;
  const q = s.quotes.find((q) => q.id === id);
  if (!q || q.status !== "Aprobada" || !q.lines.length || !validDate(q.date))
    throw Error("Aprueba una cotización con productos y fecha válida.");
  const quantities = new Map<string, number>();
  for (const line of q.lines) {
    if (!Number.isSafeInteger(line.qty) || line.qty < 1)
      throw Error("Cantidad inválida.");
    quantities.set(
      line.product,
      (quantities.get(line.product) ?? 0) + line.qty,
    );
  }
  for (const [id, qty] of quantities)
    if (available(s, id, q.date) < qty)
      throw Error(
        `Stock insuficiente para ${s.products.find((p) => p.id === id)?.name ?? id}.`,
      );
  const revenue = quoteTotal(q);
  const event: Event = {
    id: uid(),
    quote: q.id,
    name: q.name,
    customer: q.customer,
    date: q.date,
    guests: q.guests,
    branch: q.branch,
    stage: "Confirmado",
    lines: q.lines,
    revenue,
    cost: q.setup + q.transport,
    staff: "",
    vehicle: "",
  };
  return log(
    {
      ...s,
      quotes: s.quotes.map((x) =>
        x.id === id ? { ...x, status: "Convertida" } : x,
      ),
      events: [...s.events, event],
    },
    `Reserva confirmada · ${q.name}`,
  );
}
export function recordReturn(
  s: State,
  eventId: string,
  productId: string,
  returned: number,
  damaged: number,
): State {
  const event = s.events.find((e) => e.id === eventId);
  const product = s.products.find((p) => p.id === productId);
  const sent =
    event?.lines
      .filter((l) => l.product === productId)
      .reduce((n, l) => n + l.qty, 0) ?? 0;
  if (
    !event ||
    event.stage !== "Inspección" ||
    !product ||
    !sent ||
    !Number.isInteger(returned) ||
    !Number.isInteger(damaged) ||
    returned > sent ||
    damaged < 0 ||
    returned < damaged
  )
    throw Error("Revisa el conteo y el estado de inspección.");
  if (s.incidents.some((x) => x.event === eventId && x.product === productId))
    return s;
  const missing = sent - returned,
    amount = missing * product.cost + damaged * Math.round(product.cost * 0.3);
  const incident = {
    id: uid(),
    event: eventId,
    product: productId,
    missing,
    damaged,
    amount,
  };
  const approvals = amount
    ? [
        {
          id: uid(),
          kind: "damage" as const,
          title: `Cargo propuesto · ${event.name}`,
          ref: incident.id,
          qty: missing + damaged,
          amount,
          status: "Pendiente" as const,
        },
        ...s.approvals,
      ]
    : s.approvals;
  return log(
    {
      ...s,
      incidents: [incident, ...s.incidents],
      approvals,
      events: s.events.map((e) =>
        e.id === eventId ? { ...e, cost: e.cost + amount } : e,
      ),
    },
    `Inspección · ${missing} faltantes, ${damaged} dañados`,
  );
}
export function decide(s: State, id: string, approve: boolean): State {
  if (!s.approvals.some((a) => a.id === id && a.status === "Pendiente"))
    return s;
  return log(
    {
      ...s,
      approvals: s.approvals.map((a) =>
        a.id === id ? { ...a, status: approve ? "Aprobada" : "Rechazada" } : a,
      ),
    },
    approve ? "Aprobación simulada" : "Solicitud rechazada",
  );
}
export function receive(s: State, id: string): State {
  const a = s.approvals.find(
    (a) => a.id === id && a.kind === "purchase" && a.status === "Aprobada",
  );
  if (!a) return s;
  return log(
    {
      ...s,
      approvals: s.approvals.map((x) =>
        x.id === id ? { ...x, status: "Recibida" } : x,
      ),
      movements: [
        {
          id: uid(),
          product: a.ref,
          delta: a.qty,
          note: "Recepción de compra",
        },
        ...s.movements,
      ],
    },
    "Compra recibida",
  );
}
export function seed(tenant = "maison", base = today()): State {
  const products: Product[] = Array.from(
    { length: tenant === "maison" ? 120 : 24 },
    (_, i) => {
      const [name, category, material, stock, price] =
        families[i % families.length];
      const series = Math.floor(i / families.length);
      return {
        id: `${tenant.toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
        name: name + (series ? ` · ${collections[series]}` : ""),
        category,
        material,
        color: ["Marfil", "Dorado", "Rosa", "Salvia"][series % 4],
        collection: collections[(series + Math.floor((i % 12) / 4) * 4) % 12],
        stock: Math.max(4, stock - series * 5),
        price: (price + series * 8) * 100,
        cost: (price + series * 8) * 450,
        image: images[(i + Math.floor(i / 12)) % 6],
        warehouse: warehouses[i % 3 === 0 ? 1 : 0],
      };
    },
  );
  const names = [
    "Boda Sofía & Alejandro",
    "Cena editorial Rosewood",
    "Boda Isabella & James",
    "Gala Fundación Riviera",
    "Cena privada Caleta",
    "Boda Valentina & Nicolás",
    "Foro Horizonte",
    "Brunch Maison",
  ];
  const events: Event[] = names.map((name, i) => ({
    id: `${tenant}-E${i + 1}`,
    quote: "",
    name: tenant === "maison" ? name : `Celebración Lino ${i + 1}`,
    customer: [
      "Sofía Herrera",
      "Estudio Palma",
      "Isabella Lane",
      "Fundación Riviera",
    ][i % 4],
    date: offset(base, [-2, 3, 5, 8, 11, -38, -72, -103][i]),
    guests: [300, 85, 150, 180, 55, 200, 110, 80][i],
    branch: branches[i % 3],
    stage: i === 0 ? "Inspección" : i > 4 ? "Cerrado" : "Confirmado",
    lines: (i === 0 ? [products[2]] : products.slice(i % 5, (i % 5) + 3)).map(
      (p) => ({
        product: p.id,
        qty: i === 0 ? 300 : Math.min(75, p.stock),
        unit: p.price,
      }),
    ),
    revenue: [
      18650000, 9575000, 14680000, 12460000, 7250000, 19570000, 14750000,
      12030000,
    ][i],
    cost: [
      9400000, 5140000, 7800000, 7300000, 3800000, 11600000, 8810000, 7100000,
    ][i],
    staff: i === 0 ? "EMP-1" : "",
    vehicle: i === 0 ? vehicles[0] : "",
  }));
  return {
    tenant,
    products,
    events,
    quotes: [],
    incidents: [],
    approvals: [],
    movements: [],
    favorites: [],
    absence: [],
    audit: [],
    leads: [
      {
        id: tenant + "-lead",
        name: "Renata Villaseñor",
        body: "Necesito vajilla blanca, cubiertos dorados y cristalería para una boda de 150 invitados en Tulum, estilo romántico.",
        stage: "Nuevo lead",
      },
      {
        id: tenant + "-supplier",
        name: "Atelier Cristal · proveedor",
        body: "Reposición de copas. Lote disponible: 40 unidades para entrega en depósito.",
        stage: "Proveedor",
      },
    ],
  };
}
