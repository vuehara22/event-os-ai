"use client";
import Link from "next/link";
import { z } from "zod";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ChevronDown,
  ClipboardList,
  Flower2,
  Grid2X2,
  Heart,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Search,
  Settings,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";
import { agents, groups, labels, providers } from "../../lib/content";
import {
  available,
  branches,
  collections,
  convert,
  decide,
  images,
  log,
  money,
  offset,
  quoteTotal,
  receive,
  recordReturn,
  seed,
  staff,
  stages,
  today,
  uid,
  validDate,
  vehicles,
  warehouses,
  type Event,
  type Line,
  type Product,
  type Quote,
  type State,
} from "../../lib/domain";
import { Brand } from "../public-site";

const icons = [
  LayoutDashboard,
  Grid2X2,
  Flower2,
  CalendarDays,
  ClipboardList,
  Package,
  Truck,
  Users,
  ChartNoAxesCombined,
  Sparkles,
  Settings,
];
const key = "eventos-demo-v1";
const orgs: Record<string, string> = {
  maison: "Maison Fleur",
  lino: "Casa Lino",
};
const photo = (name: string) => "/images/" + name + ".jpg";
const initial = () => seed("maison", "2026-12-10");
type Update = (fn: (s: State) => State, message?: string) => void;
type Context = { s: State; commit: Update; branch: string };
function useDemo() {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    function refresh() {
      try {
        const tenant = localStorage.getItem(key + "-tenant") || "maison";
        if (!Object.hasOwn(orgs, tenant)) throw Error();
        const stored = localStorage.getItem(key + "-" + tenant);
        setS(stored ? JSON.parse(stored) : seed(tenant));
      } catch {
        setS(seed());
      }
    }
    const frame = window.requestAnimationFrame(() => {
      refresh();
      setReady(true);
    });
    window.addEventListener("storage", refresh);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const commit: Update = (fn, message) => {
    try {
      const stored = localStorage.getItem(key + "-" + s.tenant);
      const next = fn(stored ? JSON.parse(stored) : s);
      localStorage.setItem(key + "-" + s.tenant, JSON.stringify(next));
      setS(next);
      setNotice(message ?? "Cambios guardados en esta demo.");
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los cambios.",
      );
    }
  };
  function switchOrg(tenant: string) {
    localStorage.setItem(key + "-tenant", tenant);
    const data = localStorage.getItem(key + "-" + tenant);
    setS(data ? JSON.parse(data) : seed(tenant));
    setNotice("Empresa activa · " + orgs[tenant]);
  }
  function reset() {
    localStorage.removeItem(key + "-" + s.tenant);
    setS(seed(s.tenant));
    setNotice("Datos originales restaurados.");
  }
  return { s, ready, notice, setNotice, commit, switchOrg, reset };
}
function Panel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Badge({ children }: { children: ReactNode }) {
  return <span className="badge">{children}</span>;
}
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {head.map((t) => (
              <th key={t}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && (
        <p className="empty">Sin registros para esta vista.</p>
      )}
    </div>
  );
}
function Go({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="text-link" href={"/demo/" + to}>
      {children} <ArrowUpRight size={15} />
    </Link>
  );
}
function download(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value)
              .replace(/^[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Dashboard({ s, branch }: Context) {
  const [period, setPeriod] = useState("all");
  const month = today().slice(0, 7);
  const subset = s.events.filter(
    (e) =>
      (!branch || e.branch === branch) &&
      (period === "all" || e.date.startsWith(month)),
  );
  const total = subset.reduce((n, e) => n + e.revenue, 0),
    cost = subset.reduce((n, e) => n + e.cost, 0);
  const upcoming = subset
    .filter((e) => e.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date));
  const chart = Array.from({ length: 6 }, (_, i) => {
    const date = new Date(today() + "T12:00:00Z");
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() - 5 + i);
    const monthKey = date.toISOString().slice(0, 7);
    return {
      name: new Intl.DateTimeFormat("es-MX", {
        month: "short",
        timeZone: "UTC",
      }).format(date),
      value: subset
        .filter((e) => e.date.startsWith(monthKey))
        .reduce((n, e) => n + e.revenue, 0),
    };
  });
  const max = Math.max(...chart.map((x) => x.value), 1);
  return (
    <>
      <section className="dashboard-hero">
        <img src="/images/table.jpg" alt="Montaje editorial de una mesa" />
        <div>
          <span className="eyebrow">RIVIERA MAYA, MÉXICO</span>
          <h1>
            Bienvenida a<br />
            <em>{orgs[s.tenant]}.</em>
          </h1>
          <p>Coordina tus eventos, tu equipo y cada pieza de tu inventario.</p>
          <Link href="/demo/quotes" className="button">
            <Plus size={17} /> Nueva cotización
          </Link>
        </div>
      </section>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">VISTA EJECUTIVA</span>
          <h2>Tu operación, hoy</h2>
        </div>
        <select
          value={period}
          aria-label="Periodo"
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="all">Todo el historial</option>
          <option value="month">Este mes</option>
        </select>
      </div>
      <div className="metric-grid">
        {[
          [
            ChartNoAxesCombined,
            "Ingresos de eventos",
            money(total),
            "Valor de contratos",
          ],
          [
            ArrowDownRight,
            "Margen estimado",
            total ? Math.round(((total - cost) / total) * 100) + "%" : "0%",
            "Ingresos menos costos",
          ],
          [
            CalendarDays,
            "Próximos eventos",
            upcoming.length,
            "En el periodo seleccionado",
          ],
          [
            Package,
            "Unidades disponibles",
            s.products
              .reduce((n, p) => n + available(s, p.id, today()), 0)
              .toLocaleString("es-MX"),
            "Inventario de la empresa",
          ],
        ].map(([I, label, value, foot], i) => {
          const Icon = I as typeof Package;
          return (
            <article className="metric" key={i}>
              <div>
                <span>{String(label)}</span>
                <Icon size={17} />
              </div>
              <strong>{String(value)}</strong>
              <small>{String(foot)}</small>
            </article>
          );
        })}
      </div>
      <div className="dash-columns">
        <Panel title="Evolución de ingresos">
          <div className="chart" aria-label="Ingresos por mes">
            {chart.map((x) => (
              <div className="bar-group" key={x.name}>
                <div className="bar-track">
                  <div
                    className="bar"
                    title={money(x.value)}
                    style={{ height: `${Math.max(2, (x.value / max) * 100)}%` }}
                  />
                </div>
                <small>{x.name}</small>
              </div>
            ))}
          </div>
        </Panel>
        <Panel
          title="Agenda de eventos"
          action={<Go to="calendar">Calendario</Go>}
        >
          {upcoming.slice(0, 4).map((x) => (
            <div className="agenda-row" key={x.id}>
              <span>{x.date.slice(-2)}</span>
              <div>
                <strong>{x.name}</strong>
                <small>
                  {x.branch} · {x.guests} invitados
                </small>
              </div>
              <Badge>{x.stage}</Badge>
            </div>
          ))}
          {!upcoming.length && <p>Sin eventos próximos.</p>}
        </Panel>
      </div>
      <Panel
        title="Resumen ejecutivo"
        action={<Go to="copilot">Consultar copiloto</Go>}
      >
        <p>
          {upcoming.length} eventos próximos,{" "}
          {s.approvals.filter((x) => x.status === "Pendiente").length}{" "}
          aprobaciones pendientes y{" "}
          {s.events.filter((e) => e.stage === "Inspección").length} devoluciones
          en inspección.
        </p>
      </Panel>
    </>
  );
}
function Catalog({
  s,
  commit,
  portal = false,
  collectionView = false,
  tableOnly = false,
}: {
  s: State;
  commit: Update;
  portal?: boolean;
  collectionView?: boolean;
  tableOnly?: boolean;
}) {
  const [query, setQuery] = useState(""),
    [cat, setCat] = useState(""),
    [collection, setCollection] = useState(""),
    [color, setColor] = useState(""),
    [material, setMaterial] = useState(""),
    [limit, setLimit] = useState(""),
    [date, setDate] = useState(""),
    [warehouse, setWarehouse] = useState(""),
    [view, setView] = useState(tableOnly ? "table" : "grid"),
    [page, setPage] = useState(1);
  const products = s.products.filter(
    (p) =>
      (p.name + " " + p.id).toLowerCase().includes(query.toLowerCase()) &&
      (!cat || p.category === cat) &&
      (!collection || p.collection === collection) &&
      (!color || p.color === color) &&
      (!material || p.material === material) &&
      (!warehouse || p.warehouse === warehouse) &&
      (!limit || p.price <= Number(limit) * 100) &&
      (!date || tableOnly || available(s, p.id, date) > 0),
  );
  const shown = products.slice(0, page * 12);
  const fields: [
    [string, string, (x: string) => void, string[]],
    [string, string, (x: string) => void, string[]],
    [string, string, (x: string) => void, string[]],
    [string, string, (x: string) => void, string[]],
    [string, string, (x: string) => void, string[]],
  ] = [
    ["Categoría", cat, setCat, [...new Set(s.products.map((p) => p.category))]],
    ["Colección", collection, setCollection, collections],
    ["Color", color, setColor, [...new Set(s.products.map((p) => p.color))]],
    [
      "Material",
      material,
      setMaterial,
      [...new Set(s.products.map((p) => p.material))],
    ],
    ["Depósito", warehouse, setWarehouse, warehouses],
  ];
  return (
    <>
      {collectionView && (
        <div className="collection-strip">
          {collections.map((x, i) => (
            <button
              key={x}
              type="button"
              aria-pressed={collection === x}
              onClick={() => setCollection(collection === x ? "" : x)}
            >
              <img src={photo(images[i % 6])} alt="" />
              <span>{x}</span>
            </button>
          ))}
        </div>
      )}
      <div className="panel filter-panel">
        <div className="filters">
          <div className="search-input">
            <Search size={17} />
            <input
              aria-label="Buscar productos"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o SKU"
            />
          </div>
          {fields.map(([label, value, set, options]) => (
            <select
              aria-label={label}
              key={label}
              value={value}
              onChange={(e) => set(e.target.value)}
            >
              <option value="">{label} · Todos</option>
              {options.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
          <label>
            Fecha de disponibilidad
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label>
            Precio máximo (MXN)
            <input
              type="number"
              value={limit}
              min={0}
              onChange={(e) => setLimit(e.target.value)}
            />
          </label>
        </div>
        <div className="panel-head catalog-count">
          <span>{products.length} referencias · Fotos de inspiración</span>
          <div className="actions">
            {!tableOnly && (
              <>
                <button
                  className="button outline compact"
                  onClick={() => setView(view === "grid" ? "table" : "grid")}
                >
                  {view === "grid" ? "Vista de tabla" : "Vista de galería"}
                </button>
              </>
            )}
            <button
              className="button outline compact"
              onClick={() =>
                download("inventario.csv", [
                  [
                    "SKU",
                    "Producto",
                    "Depósito",
                    "Stock inicial",
                    "Disponibilidad",
                  ],
                  ...products.map((p) => [
                    p.id,
                    p.name,
                    p.warehouse,
                    p.stock,
                    available(s, p.id, date || today()),
                  ]),
                ])
              }
            >
              Exportar CSV
            </button>
          </div>
        </div>
      </div>
      {view === "table" ? (
        <Panel title="Existencias y disponibilidad">
          <Table
            head={[
              "SKU",
              "Producto",
              "Depósito",
              "Stock físico",
              "Disponible",
              "Precio",
            ]}
            rows={shown.map((p) => [
              p.id,
              p.name,
              p.warehouse,
              p.stock +
                s.movements
                  .filter((m) => m.product === p.id)
                  .reduce((n, m) => n + m.delta, 0) -
                s.incidents
                  .filter((i) => i.product === p.id)
                  .reduce((n, i) => n + i.missing, 0),
              available(s, p.id, date || today()),
              money(p.price),
            ])}
          />
        </Panel>
      ) : (
        <div className="product-grid">
          {shown.map((p) => (
            <article className="product" key={p.id}>
              <img
                src={photo(p.image)}
                alt="Escena editorial de inspiración"
                loading="lazy"
              />
              <div>
                <small>
                  {p.category} · {p.collection}
                </small>
                <h3>{p.name}</h3>
                <p>
                  {money(p.price)} MXN · {available(s, p.id, date || today())}{" "}
                  disponibles
                </p>
                <details>
                  <summary>Detalles</summary>
                  <p>
                    {p.id} · {p.color} · {p.material}
                    <br />
                    {p.warehouse}
                    <br />
                    Reposición {money(p.cost)}
                  </p>
                </details>
                {portal && (
                  <button
                    className="button outline compact"
                    onClick={() =>
                      commit((d) => ({
                        ...d,
                        favorites: d.favorites.includes(p.id)
                          ? d.favorites.filter((id) => id !== p.id)
                          : [...d.favorites, p.id],
                      }))
                    }
                  >
                    <Heart size={15} />
                    {s.favorites.includes(p.id)
                      ? "Quitar favorito"
                      : "Guardar favorito"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {products.length > shown.length && (
        <button className="button outline" onClick={() => setPage(page + 1)}>
          Ver más referencias <ChevronDown size={16} />
        </button>
      )}
    </>
  );
}
const quoteSchema = z.object({
  name: z.string().trim().min(1).max(100),
  customer: z.string().trim().min(1).max(100),
  date: z.string().refine(validDate),
  guests: z.number().int().min(1).max(10000),
  branch: z.string().refine((value) => branches.includes(value)),
  lines: z
    .array(
      z.object({
        product: z.string(),
        qty: z.number().int().min(1).max(10000),
        unit: z.number().int().nonnegative(),
      }),
    )
    .min(1)
    .max(120),
  transport: z.number().int().min(0).max(100000000).optional(),
  setup: z.number().int().min(0).max(100000000).optional(),
  tax: z.number().min(0).max(100).optional(),
  discount: z.number().min(0).max(100).optional(),
});
function createQuote(s: State, request: z.input<typeof quoteSchema>): State {
  const result = quoteSchema.safeParse(request);
  if (!result.success)
    throw Error(
      "Revisa la fecha, cliente, invitados, cantidades y valores de la cotización.",
    );
  const input = result.data;
  if (
    input.lines.some(
      (l) => !s.products.some((p) => p.id === l.product && p.price === l.unit),
    )
  )
    throw Error(
      "La cotización contiene una referencia o precio que no está en el catálogo.",
    );
  const q: Quote = {
    transport: 0,
    setup: 0,
    tax: 0,
    discount: 0,
    ...input,
    id: uid(),
    status: "Borrador",
  };
  return log(
    { ...s, quotes: [q, ...s.quotes] },
    "Cotización preparada · " + q.name,
  );
}
function findProducts(s: State, text: string) {
  const patterns: [RegExp, string][] = [
    [/silla|chair/i, "Sillas"],
    [/vajilla|plato|plate|dinnerware/i, "Vajilla"],
    [/copa|cristaler|champagne|glass/i, "Cristalería"],
    [/cubierto|cutlery|flatware/i, "Cubiertos"],
    [/mantel|linen/i, "Mantelería"],
    [/mesa|table|mobiliario|furniture/i, "Mesas"],
  ];
  const cats = patterns.filter(([r]) => r.test(text)).map(([, c]) => c);
  return (cats.length ? cats : ["Sillas", "Vajilla", "Cristalería"]).flatMap(
    (category) => {
      const products = s.products.filter((p) => p.category === category);
      const preferred =
        /dorado|gold/i.test(text) && ["Cubiertos", "Sillas"].includes(category)
          ? products.find((p) => p.color === "Dorado")
          : undefined;
      return (preferred ?? products[0]) ? [preferred ?? products[0]] : [];
    },
  );
}
function QuoteAgent({ s, commit, lead = false }: Context & { lead?: boolean }) {
  const [text, setText] = useState(lead ? s.leads[0].body : "");
  const [date, setDate] = useState("");
  const [result, setResult] = useState("");
  const [brief, setBrief] = useState<{
    date: string;
    guests: number;
    lines: Line[];
  } | null>(null);
  function interpret(e: FormEvent) {
    e.preventDefault();
    setBrief(null);
    const count = Number(
      text.match(
        /\b(\d{1,4})\s*(?:invitados|personas|guests|copas|sillas|chairs|glasses)/i,
      )?.[1] ?? 0,
    );
    const iso = text.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
    const months = [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ];
    const englishMonths = [
      "january",
      "february",
      "march",
      "april",
      "may",
      "june",
      "july",
      "august",
      "september",
      "october",
      "november",
      "december",
    ];
    const spoken = text.toLowerCase().match(/(\d{1,2}) de (\w+)/);
    const english = text
      .toLowerCase()
      .match(
        /(\b(?:january|february|march|april|may|june|july|august|september|october|november|december)) (\d{1,2})\b/,
      );
    const monthIndex = spoken
      ? months.indexOf(spoken[2])
      : english
        ? englishMonths.indexOf(english[1])
        : -1;
    const day = spoken?.[1] ?? english?.[2];
    let parsed = iso ?? "";
    if (!parsed && monthIndex >= 0 && day) {
      const md =
        String(monthIndex + 1).padStart(2, "0") + "-" + day.padStart(2, "0");
      parsed = today().slice(0, 4) + "-" + md;
      if (parsed < today())
        parsed = String(Number(today().slice(0, 4)) + 1) + "-" + md;
    }
    const saturday = new Date(today() + "T00:00:00Z").getUTCDay();
    if (!parsed && /sábado|saturday/i.test(text))
      parsed = offset(today(), (6 - saturday + 7) % 7);
    const requested = date || parsed;
    if (!count || !validDate(requested)) {
      setResult(
        "Indica la cantidad de personas o piezas y selecciona una fecha. / Please provide a quantity and date.",
      );
      return;
    }
    const products = findProducts(s, text);
    const lines = products.map((p) => ({
      product: p.id,
      qty:
        p.category === "Mesas"
          ? Math.ceil(count / 8)
          : p.category === "Mantelería"
            ? Math.ceil(count / 8)
            : count,
      unit: p.price,
    }));
    setBrief({ date: requested, guests: count, lines });
    setResult(
      "Selección del catálogo para " +
        requested +
        ". Reserva sujeta a confirmación.",
    );
  }
  return (
    <Panel
      title={
        lead
          ? "Clasificar y preparar propuesta"
          : "Asistente de cotización · simulación"
      }
    >
      <form onSubmit={interpret}>
        <label>
          Solicitud comercial
          <textarea
            value={text}
            maxLength={1500}
            onChange={(e) => setText(e.target.value)}
            required
            placeholder="Necesito 200 copas de champagne para el sábado."
          />
        </label>
        <label>
          Fecha del evento
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <button className="button">
          <Sparkles size={16} /> Analizar solicitud
        </button>
      </form>
      {result && <p role="status">{result}</p>}
      {brief && (
        <>
          <Table
            head={[
              "Producto",
              "Cantidad",
              "Disponible",
              "Reserva adicional sugerida",
              "Precio unitario",
            ]}
            rows={brief.lines.map((l) => [
              s.products.find((p) => p.id === l.product)?.name,
              l.qty,
              available(s, l.product, brief.date),
              Math.max(
                0,
                Math.min(
                  Math.ceil(l.qty * 0.05),
                  available(s, l.product, brief.date) - l.qty,
                ),
              ),
              money(l.unit),
            ])}
          />
          <p>
            {money(
              brief.lines.reduce((n, l) => n + l.qty * l.unit, 0) + 420000,
            )}{" "}
            estimados con transporte y montaje.
          </p>
          <button
            className="button"
            onClick={() =>
              commit((d) => {
                const next = createQuote(d, {
                  ...brief,
                  name:
                    "Propuesta · " +
                    (/boda|wedding/i.test(text) ? "Boda" : "Evento"),
                  customer: lead ? d.leads[0].name : "Cliente de demostración",
                  branch: /tulum/i.test(text) ? "Tulum" : branches[0],
                  transport: 250000,
                  setup: 170000,
                });
                return lead
                  ? {
                      ...next,
                      leads: next.leads.map((x, i) =>
                        i === 0 ? { ...x, stage: "Consulta calificada" } : x,
                      ),
                    }
                  : next;
              }, "Borrador disponible en Cotizaciones.")
            }
          >
            Guardar borrador
          </button>{" "}
          <Go to="quotes">Ver cotizaciones</Go>
        </>
      )}
    </Panel>
  );
}
function Quotes({ s, commit, branch }: Context) {
  const [editing, setEditing] = useState<Quote | null>(null),
    [selected, setSelected] = useState(""),
    [product, setProduct] = useState(""),
    [qty, setQty] = useState(1),
    [lines, setLines] = useState<Line[]>([]);
  const q = s.quotes.find((x) => x.id === selected);
  function edit(x: Quote) {
    setEditing(x);
    setLines(x.lines);
    document
      .querySelector("#quote-form")
      ?.scrollIntoView({ behavior: "smooth" });
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = new FormData(e.currentTarget);
    const input = {
      name: String(v.get("name")),
      customer: String(v.get("customer")),
      date: String(v.get("date")),
      guests: Number(v.get("guests")),
      branch: String(v.get("branch")),
      transport: Math.round(Number(v.get("transport") || 0) * 100),
      setup: Math.round(Number(v.get("setup") || 0) * 100),
      tax: Number(v.get("tax") || 0),
      discount: Number(v.get("discount") || 0),
      lines,
    };
    commit((d) => {
      const next = createQuote(d, input);
      if (!editing) return next;
      if (!d.quotes.some((x) => x.id === editing.id && x.status === "Borrador"))
        throw Error("Solo se pueden editar borradores.");
      return {
        ...next,
        quotes: [
          { ...next.quotes[0], id: editing.id },
          ...d.quotes.filter((x) => x.id !== editing.id),
        ],
      };
    });
  }
  function status(id: string, from: Quote["status"], to: Quote["status"]) {
    commit((d) =>
      log(
        {
          ...d,
          quotes: d.quotes.map((x) =>
            x.id === id && x.status === from ? { ...x, status: to } : x,
          ),
        },
        "Cotización · " + to,
      ),
    );
  }
  return (
    <>
      <Panel
        title="Propuestas comerciales"
        action={<Go to="customer-portal">Portal</Go>}
      >
        <Table
          head={["Evento", "Cliente", "Fecha", "Total", "Estado", "Detalle"]}
          rows={s.quotes
            .filter((q) => !branch || q.branch === branch)
            .map((q) => [
              q.name,
              q.customer,
              q.date,
              money(quoteTotal(q)),
              <Badge key="status">{q.status}</Badge>,
              <button
                key="detail"
                className="button outline compact"
                onClick={() => setSelected(q.id)}
              >
                Abrir
              </button>,
            ])}
        />
      </Panel>
      {q && (
        <div className="print-sheet">
          <Panel
            title={q.name}
            action={
              <button
                className="button outline compact"
                onClick={() => setSelected("")}
              >
                Cerrar detalle
              </button>
            }
          >
            <span className="eyebrow">
              {orgs[s.tenant]} · PROPUESTA DE DEMOSTRACIÓN
            </span>
            <p>
              {q.customer} · {q.date} · {q.guests} invitados · {q.branch}
            </p>
            <Table
              head={["Pieza", "Cantidad", "Disponible", "Total"]}
              rows={q.lines.map((l) => [
                s.products.find((p) => p.id === l.product)?.name,
                l.qty,
                available(s, l.product, q.date),
                money(l.qty * l.unit),
              ])}
            />
            <p>
              Transporte {money(q.transport)} · Montaje {money(q.setup)} ·
              Descuento {q.discount}% · Impuestos {q.tax}%
            </p>
            <div className="quote-gallery">
              {q.lines.slice(0, 4).map((l) => {
                const p = s.products.find((x) => x.id === l.product);
                return (
                  p && (
                    <figure key={l.product}>
                      <img src={photo(p.image)} alt="Referencia editorial" />
                      <figcaption>{p.name}</figcaption>
                    </figure>
                  )
                );
              })}
            </div>
            <h3>Total {money(quoteTotal(q))} MXN</h3>
            <p>
              Anticipo sugerido del 30% ·{" "}
              {money(Math.round(quoteTotal(q) * 0.3))}
            </p>
            <div className="actions no-print">
              {q.status === "Borrador" && (
                <>
                  <button
                    className="button"
                    onClick={() => status(q.id, "Borrador", "Enviada")}
                  >
                    Marcar como enviada
                  </button>
                  <button className="button outline" onClick={() => edit(q)}>
                    Editar
                  </button>
                </>
              )}
              {q.status === "Enviada" && (
                <button
                  className="button"
                  onClick={() => status(q.id, "Enviada", "Aprobada")}
                >
                  Aprobar en demo
                </button>
              )}
              {q.status === "Aprobada" && (
                <button
                  className="button"
                  onClick={() =>
                    commit(
                      (d) => convert(d, q.id),
                      "Evento confirmado y stock reservado.",
                    )
                  }
                >
                  Confirmar y reservar
                </button>
              )}
              <button className="button outline" onClick={() => window.print()}>
                Imprimir / PDF
              </button>
              <button
                className="button outline"
                onClick={() =>
                  commit((d) =>
                    createQuote(d, { ...q, name: q.name + " · copia" }),
                  )
                }
              >
                Duplicar
              </button>
            </div>
          </Panel>
        </div>
      )}
      <div id="quote-form">
        <Panel title={editing ? "Editar borrador" : "Nueva cotización"}>
          <form onSubmit={save} key={editing?.id ?? "new"}>
            <div className="form-grid">
              <label>
                Nombre del evento
                <input
                  name="name"
                  defaultValue={editing?.name}
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Cliente
                <input
                  name="customer"
                  defaultValue={editing?.customer}
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Fecha
                <input
                  type="date"
                  name="date"
                  defaultValue={editing?.date}
                  required
                />
              </label>
              <label>
                Invitados
                <input
                  type="number"
                  name="guests"
                  min="1"
                  max="10000"
                  defaultValue={editing?.guests ?? 100}
                  required
                />
              </label>
              <label>
                Sucursal
                <select
                  name="branch"
                  defaultValue={editing?.branch ?? (branch || branches[0])}
                >
                  {branches.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </label>
              {[
                [
                  "transport",
                  "Transporte",
                  editing?.transport ? editing.transport / 100 : 0,
                ],
                ["setup", "Montaje", editing?.setup ? editing.setup / 100 : 0],
                ["tax", "Impuesto (%)", editing?.tax ?? 0],
                ["discount", "Descuento (%)", editing?.discount ?? 0],
              ].map(([key, label, value]) => (
                <label key={key}>
                  {label}
                  <input
                    name={String(key)}
                    type="number"
                    step=".01"
                    min="0"
                    max={key === "tax" || key === "discount" ? 100 : 1000000}
                    defaultValue={value}
                  />
                </label>
              ))}
            </div>
            <div className="filters quote-line">
              <label>
                Producto
                <select
                  value={product}
                  onChange={(e) => setProduct(e.target.value)}
                >
                  <option value="">Seleccionar producto</option>
                  {s.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Cantidad
                <input
                  type="number"
                  value={qty}
                  min={1}
                  max={10000}
                  onChange={(e) => setQty(Number(e.target.value))}
                />
              </label>
              <button
                type="button"
                className="button outline"
                disabled={!product || !Number.isInteger(qty) || qty < 1}
                onClick={() => {
                  const p = s.products.find((x) => x.id === product);
                  if (!p) return;
                  setLines(
                    lines.some((x) => x.product === p.id)
                      ? lines.map((x) =>
                          x.product === p.id ? { ...x, qty: x.qty + qty } : x,
                        )
                      : [...lines, { product: p.id, qty, unit: p.price }],
                  );
                }}
              >
                Agregar pieza
              </button>
            </div>
            <Table
              head={["Producto", "Cantidad", "Subtotal", "Acción"]}
              rows={lines.map((l) => [
                s.products.find((p) => p.id === l.product)?.name,
                l.qty,
                money(l.qty * l.unit),
                <button
                  key="remove"
                  type="button"
                  onClick={() =>
                    setLines(lines.filter((x) => x.product !== l.product))
                  }
                >
                  Quitar
                </button>,
              ])}
            />
            <div className="actions">
              <button className="button" disabled={!lines.length}>
                Guardar cotización
              </button>
              {editing && (
                <button
                  type="button"
                  className="button outline"
                  onClick={() => {
                    setEditing(null);
                    setLines([]);
                  }}
                >
                  Salir de edición
                </button>
              )}
            </div>
          </form>
        </Panel>
      </div>
      <QuoteAgent s={s} commit={commit} branch={branch} />
    </>
  );
}
function Events({ s, commit, branch, mode }: Context & { mode: string }) {
  const [id, setId] = useState(""),
    [calendar, setCalendar] = useState("month"),
    [month, setMonth] = useState(today().slice(0, 7)),
    [warehouse, setWarehouse] = useState(""),
    [member, setMember] = useState(""),
    [vehicle, setVehicle] = useState(""),
    [eventDay, setEventDay] = useState(today());
  const list = s.events
    .filter(
      (e) =>
        (!branch || branch === e.branch) &&
        (!warehouse ||
          e.lines.some((l) =>
            s.products.some(
              (p) => p.id === l.product && p.warehouse === warehouse,
            ),
          )) &&
        (!member || e.staff === member) &&
        (!vehicle || e.vehicle === vehicle) &&
        (mode === "picking"
          ? ["Confirmado", "En preparación", "Preparado", "Cargado"].includes(
              e.stage,
            )
          : mode === "returns"
            ? [
                "Entregado",
                "Retiro",
                "Inspección",
                "Limpieza",
                "Cerrado",
              ].includes(e.stage)
            : true),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const chosen =
    list.find((e) => e.id === id) ??
    (mode === "returns"
      ? list.find((e) => e.stage === "Inspección")
      : undefined);
  const monthDate =
    month && validDate(month + "-01")
      ? month + "-01"
      : today().slice(0, 7) + "-01";
  const firstDay = new Date(monthDate + "T00:00:00Z").getUTCDay();
  const days = new Date(
    Date.UTC(Number(monthDate.slice(0, 4)), Number(monthDate.slice(5, 7)), 0),
  ).getUTCDate();
  const monthList = list.filter((e) =>
    e.date.startsWith(monthDate.slice(0, 7)),
  );
  function advance(e: Event) {
    setId(e.id);
    commit((d) => {
      const current = d.events.find((x) => x.id === e.id);
      if (!current || current.stage !== e.stage) return d;
      const next = stages[stages.indexOf(current.stage) + 1];
      if (!next) return d;
      if (["Preparado", "Cargado"].includes(next) && !current.staff)
        throw Error("Asigna un responsable de preparación.");
      if (
        next === "Preparado" &&
        !current.lines.every(
          (l) => (current.picked?.[l.product] ?? 0) === l.qty,
        )
      )
        throw Error("Completa las cantidades de la lista de preparación.");
      if (next === "Entregado" && !current.vehicle)
        throw Error("Asigna un vehículo de entrega.");
      if (
        current.stage === "Inspección" &&
        !current.lines.every((l) =>
          d.incidents.some((i) => i.event === e.id && i.product === l.product),
        )
      )
        throw Error("Completa la inspección de todos los productos.");
      return log(
        {
          ...d,
          events: d.events.map((x) =>
            x.id === e.id ? { ...x, stage: next } : x,
          ),
        },
        `${next} · ${current.name}`,
      );
    });
  }
  return (
    <>
      {mode === "calendar" && (
        <Panel title="Calendario operativo">
          <div className="filters">
            <label>
              Vista
              <select
                value={calendar}
                onChange={(e) => setCalendar(e.target.value)}
              >
                <option value="month">Mensual</option>
                <option value="week">Semanal</option>
                <option value="day">Diaria</option>
                <option value="timeline">Timeline</option>
              </select>
            </label>
            {calendar === "month" ? (
              <label>
                Mes
                <input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
              </label>
            ) : (
              <label>
                Fecha
                <input
                  type="date"
                  value={eventDay}
                  onChange={(e) => setEventDay(e.target.value)}
                />
              </label>
            )}
            <select
              aria-label="Depósito"
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value)}
            >
              <option value="">Todos los depósitos</option>
              {warehouses.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
            <select
              aria-label="Empleado"
              value={member}
              onChange={(e) => setMember(e.target.value)}
            >
              <option value="">Todo el equipo</option>
              {staff.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Vehículo"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
            >
              <option value="">Todos los vehículos</option>
              {vehicles.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
          {calendar === "month" ? (
            <div className="calendar-grid">
              {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d) => (
                <div className="week" key={d}>
                  {d}
                </div>
              ))}
              {Array.from({ length: firstDay }, (_, i) => (
                <div key={"p" + i} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const date = offset(monthDate, i);
                return (
                  <div key={date}>
                    <strong>{i + 1}</strong>
                    {monthList
                      .filter((e) => e.date === date)
                      .map((e) => (
                        <button key={e.id} onClick={() => setId(e.id)}>
                          {e.name}
                        </button>
                      ))}
                  </div>
                );
              })}
            </div>
          ) : (
            <Table
              head={["Fecha", "Evento", "Actividad"]}
              rows={list
                .filter(
                  (e) =>
                    calendar === "timeline" ||
                    (calendar === "day"
                      ? e.date === eventDay
                      : validDate(eventDay) &&
                        e.date >= eventDay &&
                        e.date <= offset(eventDay, 6)),
                )
                .map((e) => [
                  e.date,
                  <button key={e.id} onClick={() => setId(e.id)}>
                    {e.name}
                  </button>,
                  e.stage,
                ])}
            />
          )}
        </Panel>
      )}
      <Panel
        title={
          mode === "returns"
            ? "Recepciones y devoluciones"
            : mode === "picking"
              ? "Pedidos por preparar"
              : mode === "logistics"
                ? "Rutas y entregas · planificación ilustrativa"
                : "Eventos registrados"
        }
        action={<Go to="quotes">Crear desde cotización</Go>}
      >
        <Table
          head={["Evento", "Fecha", "Sucursal", "Estado", "Detalle"]}
          rows={list.map((e) => [
            e.name,
            e.date,
            e.branch,
            <Badge key="stage">{e.stage}</Badge>,
            <button
              className="button outline compact"
              key="detail"
              onClick={() => setId(e.id)}
            >
              Abrir
            </button>,
          ])}
        />
      </Panel>
      {chosen && (
        <Panel
          title={chosen.name}
          action={
            <button
              className="button outline compact"
              onClick={() => window.print()}
            >
              Imprimir ficha
            </button>
          }
        >
          <p>
            {chosen.customer} · {chosen.date} · {chosen.guests} invitados ·{" "}
            {chosen.branch}
          </p>
          <div className="timeline">
            {stages.map((t, i) => (
              <span
                className={i <= stages.indexOf(chosen.stage) ? "done" : ""}
                key={t}
              >
                {i < stages.indexOf(chosen.stage) && <Check size={12} />} {t}
              </span>
            ))}
          </div>
          <div className="filters">
            <label>
              Responsable
              <select
                value={chosen.staff}
                onChange={(e) => {
                  const val = e.target.value;
                  commit((d) => {
                    if (
                      d.absence.includes(val) ||
                      (val &&
                        d.events.some(
                          (x) =>
                            x.id !== chosen.id &&
                            x.date === chosen.date &&
                            x.staff === val &&
                            x.stage !== "Cerrado",
                        ))
                    )
                      throw Error("Responsable ausente u ocupado.");
                    return log(
                      {
                        ...d,
                        events: d.events.map((x) =>
                          x.id === chosen.id ? { ...x, staff: val } : x,
                        ),
                      },
                      "Asignación de personal",
                    );
                  });
                }}
              >
                <option value="">Sin asignar</option>
                {staff.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name} · {x.team}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Vehículo
              <select
                value={chosen.vehicle}
                onChange={(e) => {
                  const val = e.target.value;
                  commit((d) => {
                    if (
                      val &&
                      d.events.some(
                        (x) =>
                          x.id !== chosen.id &&
                          x.vehicle === val &&
                          x.date === chosen.date &&
                          x.stage !== "Cerrado",
                      )
                    )
                      throw Error(
                        "Conflicto de vehículo. Elige otra unidad disponible.",
                      );
                    return log(
                      {
                        ...d,
                        events: d.events.map((x) =>
                          x.id === chosen.id ? { ...x, vehicle: val } : x,
                        ),
                      },
                      "Asignación de vehículo",
                    );
                  });
                }}
              >
                <option value="">Sin asignar</option>
                {vehicles.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
          <Table
            head={["Producto", "SKU", "Pedido", "Preparación"]}
            rows={chosen.lines.map((l) => {
              const p = s.products.find((x) => x.id === l.product);
              const packed =
                chosen.picked?.[l.product] ??
                (stages.indexOf(chosen.stage) >= stages.indexOf("Preparado")
                  ? l.qty
                  : 0);
              const preparation =
                chosen.stage === "En preparación" ? (
                  <input
                    key={l.product}
                    aria-label={"Preparado · " + p?.name}
                    type="number"
                    min={0}
                    max={l.qty}
                    value={packed}
                    onChange={(e) => {
                      const value = Number(e.target.value);
                      if (
                        !Number.isInteger(value) ||
                        value < 0 ||
                        value > l.qty
                      )
                        return;
                      commit(
                        (d) => ({
                          ...d,
                          events: d.events.map((x) =>
                            x.id === chosen.id && x.stage === "En preparación"
                              ? {
                                  ...x,
                                  picked: { ...x.picked, [l.product]: value },
                                }
                              : x,
                          ),
                        }),
                        "Cantidad preparada actualizada.",
                      );
                    }}
                  />
                ) : (
                  `${packed} / ${l.qty}`
                );
              return [p?.name, l.product, l.qty, preparation];
            })}
          />
          {chosen.stage === "Inspección" && (
            <div className="mini-grid">
              {chosen.lines.map((l) => {
                const incident = s.incidents.find(
                  (x) => x.event === chosen.id && x.product === l.product,
                );
                return (
                  <form
                    className="soft-panel"
                    key={l.product}
                    onSubmit={(e) => {
                      e.preventDefault();
                      const data = new FormData(e.currentTarget);
                      commit((d) =>
                        recordReturn(
                          d,
                          chosen.id,
                          l.product,
                          Number(data.get("returned")),
                          Number(data.get("damaged")),
                        ),
                      );
                    }}
                  >
                    <h3>{s.products.find((x) => x.id === l.product)?.name}</h3>
                    {incident ? (
                      <p>
                        {incident.missing} faltantes · {incident.damaged}{" "}
                        dañados
                      </p>
                    ) : (
                      <>
                        <label>
                          Devueltos
                          <input
                            name="returned"
                            type="number"
                            required
                            min={0}
                            max={l.qty}
                            defaultValue={l.qty}
                          />
                        </label>
                        <label>
                          Dañados
                          <input
                            name="damaged"
                            type="number"
                            required
                            min={0}
                            max={l.qty}
                            defaultValue={0}
                          />
                        </label>
                        <button className="button">Registrar inspección</button>
                      </>
                    )}
                  </form>
                );
              })}
            </div>
          )}
          <p>
            Ingresos {money(chosen.revenue)} · Costos {money(chosen.cost)} ·
            Margen {money(chosen.revenue - chosen.cost)}
          </p>
          {chosen.stage !== "Cerrado" && (
            <button className="button" onClick={() => advance(chosen)}>
              Avanzar a {stages[stages.indexOf(chosen.stage) + 1]}{" "}
              <ArrowRight size={16} />
            </button>
          )}
          {stages.indexOf(chosen.stage) >= stages.indexOf("Entregado") && (
            <p>
              Comprobante simulado · {chosen.id} · {chosen.vehicle}
            </p>
          )}
        </Panel>
      )}
    </>
  );
}
type Board = {
  id: string;
  name: string;
  collection: string;
  guests: number;
  date: string;
  ids: string[];
};
function Stylist({
  s,
  commit,
  branch,
  boardsOnly = false,
}: Context & { boardsOnly?: boolean }) {
  const boardKey = key + "-boards-" + s.tenant;
  const [saved, setSaved] = useState<Board[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(boardKey) ?? "[]");
    } catch {
      return [];
    }
  });
  const [style, setStyle] = useState(collections[0]),
    [guests, setGuests] = useState(80),
    [date, setDate] = useState(""),
    [chosen, setChosen] = useState<Record<string, string>>({});
  const categories = [
    "Mesas",
    "Mantelería",
    "Vajilla",
    "Cubiertos",
    "Cristalería",
    "Decoración",
    "Iluminación",
  ];
  const colors = [
    ["#f4e4e7", "#d8a7ad", "#a9b6a0", "#fcf9f5"],
    ["#fcf9f5", "#d8c3a5", "#684a58", "#b79a67"],
    ["#e4d5c4", "#853c4a", "#a4a584", "#f4ece1"],
  ];
  const products = categories
    .map(
      (cat) =>
        s.products.find((p) => p.id === chosen[cat]) ??
        s.products.find((p) => p.category === cat && p.collection === style) ??
        s.products.find((p) => p.category === cat),
    )
    .filter((p): p is Product => Boolean(p));
  const lines = products.map((p) => ({
    product: p.id,
    qty: ["Mesas", "Mantelería"].includes(p.category)
      ? Math.ceil(guests / 8)
      : ["Decoración", "Iluminación"].includes(p.category)
        ? Math.ceil(guests / 20)
        : guests,
    unit: p.price,
  }));
  function load(o: Board) {
    setDate(o.date);
    setGuests(o.guests);
    setStyle(o.collection);
    setChosen(
      Object.fromEntries(
        s.products
          .filter((p) => o.ids.includes(p.id))
          .map((p) => [p.category, p.id]),
      ),
    );
  }
  function save() {
    const board = {
      id: uid(),
      name: "Mesa " + style,
      collection: style,
      guests,
      date,
      ids: products.map((p) => p.id),
    };
    localStorage.setItem(boardKey, JSON.stringify([board, ...saved]));
    setSaved([board, ...saved]);
  }
  return (
    <>
      {(boardsOnly || saved.length > 0) && (
        <Panel title="Moodboards guardados">
          <Table
            head={["Propuesta", "Invitados", "Fecha", "Detalle"]}
            rows={saved.map((b) => [
              b.name,
              b.guests,
              b.date,
              <button
                key={b.id}
                className="button outline compact"
                onClick={() => load(b)}
              >
                Abrir
              </button>,
            ])}
          />
        </Panel>
      )}
      <Panel title="Estilismo de mesa · composición ilustrativa">
        <div className="filters">
          <label>
            Estilo
            <select
              value={style}
              onChange={(e) => {
                setStyle(e.target.value);
                setChosen({});
              }}
            >
              {collections.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Invitados
            <input
              type="number"
              min={1}
              max={10000}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            />
          </label>
          <label>
            Fecha del evento
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        </div>
        <div className="stylist-layout">
          <div
            className="table-image"
            style={{ background: colors[collections.indexOf(style) % 3][2] }}
          >
            <div
              className="table-oval"
              style={{
                background:
                  products[1]?.color === "Dorado"
                    ? "#d8c3a5"
                    : products[1]?.color === "Rosa"
                      ? "#efd1d8"
                      : "#faf2e8",
              }}
            >
              <div
                className={
                  "plate " + (products[2]?.color === "Dorado" ? "gold" : "")
                }
              />
              <div className="cutlery" />
              <div className="glass" />
              <Flower2 size={65} strokeWidth={1} />
            </div>
            <div className="swatches">
              {colors[collections.indexOf(style) % 3].map((c) => (
                <span style={{ background: c }} key={c} aria-label={c} />
              ))}
            </div>
          </div>
          <div className="form-grid">
            {products.map((p) => (
              <label key={p.category}>
                {p.category}
                <select
                  value={p.id}
                  onChange={(e) =>
                    setChosen({ ...chosen, [p.category]: e.target.value })
                  }
                >
                  {s.products
                    .filter((x) => x.category === p.category)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
              </label>
            ))}
          </div>
        </div>
        <div className="mini-grid inspiration">
          {products.slice(0, 3).map((p) => (
            <article key={p.id}>
              <img src={photo(p.image)} alt="Referencia editorial" />
              <small>{p.name}</small>
            </article>
          ))}
        </div>
        <p>
          Presupuesto estimado{" "}
          <strong>
            {money(lines.reduce((n, l) => n + l.qty * l.unit, 0))} MXN
          </strong>
        </p>
        <div className="actions">
          <button className="button outline" onClick={save}>
            Guardar moodboard
          </button>
          <button
            className="button"
            disabled={!validDate(date) || guests < 1}
            onClick={() =>
              commit((d) =>
                createQuote(d, {
                  name: "Mesa " + style,
                  customer: "Cliente de demostración",
                  date,
                  guests,
                  branch: branch || branches[0],
                  lines,
                }),
              )
            }
          >
            Convertir en cotización
          </button>
          <Go to="quotes">Ver cotizaciones</Go>
        </div>
      </Panel>
    </>
  );
}
const documents = [
  [
    "Manual de preparación",
    "La preparación comienza un día antes. Verificar cantidades y registrar diferencias durante el picking.",
  ],
  [
    "Protocolo de lavado",
    "Inspeccionar y lavar la cristalería. El inventario continúa comprometido hasta terminar el ciclo de limpieza.",
  ],
  [
    "Política de anticipos",
    "La propuesta sugiere un anticipo del 30%. El saldo debe acordarse antes de la entrega.",
  ],
  [
    "Condiciones de daños",
    "Las piezas faltantes se valoran al costo de reposición. Los daños se estiman al 30% y requieren aprobación humana.",
  ],
  [
    "Guía de tenencia",
    "Cada sucursal tiene sus eventos. Los productos pertenecen a un depósito y la disponibilidad utiliza datos de la empresa activa.",
  ],
];
function Copilot({ s, commit, branch }: Context) {
  const [query, setQuery] = useState(""),
    [answer, setAnswer] = useState<{
      agent: string;
      text: string;
      route: string;
    } | null>(null);
  function ask(e: FormEvent) {
    e.preventDefault();
    const q = query.toLowerCase();
    const events = s.events.filter((e) => !branch || e.branch === branch);
    const income = events
      .filter((x) => x.date.startsWith(today().slice(0, 7)))
      .reduce((n, x) => n + x.revenue, 0);
    const cost = events
      .filter((x) => x.date.startsWith(today().slice(0, 7)))
      .reduce((n, x) => n + x.cost, 0);
    const items = findProducts(s, q);
    const next = events.filter(
      (x) => x.date >= today() && x.date <= offset(today(), 7),
    );
    const result = /factur|ingres|gan|margen|rentab/i.test(q)
      ? {
          agent: "Finance",
          text: `Ingresos de eventos del mes: ${money(income)} MXN. Costos registrados: ${money(cost)} MXN. Margen: ${money(income - cost)} MXN.`,
          route: "finance",
        }
      : /cotiza|presup|quote/i.test(q)
        ? {
            agent: "Quote",
            text: `${s.quotes.filter((x) => x.status === "Enviada").length} propuestas enviadas requieren seguimiento. Abre Cotizaciones para preparar un borrador.`,
            route: "quotes",
          }
        : /silla|stock|invent|disponib.*pieza/i.test(q)
          ? {
              agent: "Inventory",
              text: items
                .map(
                  (p) =>
                    `${p.name}: ${available(s, p.id, today())} disponibles en la ventana de hoy.`,
                )
                .join(" "),
              route: "inventory",
            }
          : /daño|rotura|faltante|pérdida/i.test(q)
            ? {
                agent: "Damage & Loss",
                text: `Impacto estimado acumulado: ${money(s.incidents.reduce((n, x) => n + x.amount, 0))} MXN.`,
                route: "damages",
              }
            : /vehículo|entrega|retiro/i.test(q)
              ? {
                  agent: "Logistics",
                  text: `${vehicles.length} vehículos en la flota ficticia. ${events.filter((e) => e.stage === "Retiro").length} eventos en retiro.`,
                  route: "logistics",
                }
              : /personal|emplead|equipo/i.test(q)
                ? {
                    agent: "Staff",
                    text: `${staff.length - s.absence.length} personas activas; ${next.filter((x) => !x.staff).length} eventos próximos pendientes de asignación.`,
                    route: "staff",
                  }
                : /compra|repon|proveedor/i.test(q)
                  ? {
                      agent: "Procurement",
                      text: `${s.approvals.filter((x) => x.kind === "purchase" && x.status === "Pendiente").length} solicitudes de compra pendientes.`,
                      route: "procurement",
                    }
                  : {
                      agent: "Executive Orchestrator",
                      text: next.length
                        ? "Próximos siete días: " +
                          next
                            .map((x) => x.name + " (" + x.date + ")")
                            .join(", ") +
                          "."
                        : "No hay eventos en los próximos siete días.",
                      route: "calendar",
                    };
    setAnswer(result);
    commit(
      (d) => log(d, "Consulta ejecutiva · " + result.agent),
      "Consulta registrada en auditoría.",
    );
  }
  return (
    <Panel title="EventOS Executive Copilot">
      <p>
        Agentes deterministas de demostración. Las respuestas usan inventario,
        eventos y finanzas de la empresa activa.
      </p>
      <div className="actions">
        {[
          "¿Cuánto facturamos este mes?",
          "¿Qué eventos tenemos esta semana?",
          "¿Cuántas sillas tenemos disponibles?",
          "¿Cuánto perdimos por faltantes?",
        ].map((t) => (
          <button
            className="button outline compact"
            key={t}
            onClick={() => setQuery(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <form onSubmit={ask}>
        <label>
          Consulta
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            maxLength={500}
            required
          />
        </label>
        <button className="button">
          <Sparkles size={16} /> Consultar datos
        </button>
      </form>
      {answer && (
        <div className="notice">
          <Badge>{answer.agent} Agent</Badge>
          <p>{answer.text}</p>
          <Go to={answer.route}>Abrir fuente de datos</Go>
        </div>
      )}
    </Panel>
  );
}
function Operations({
  s,
  commit,
  branch,
  module,
}: Context & { module: string }) {
  const [filter, setFilter] = useState(""),
    [id, setId] = useState(s.products[2]?.id ?? ""),
    [qty, setQty] = useState(40),
    [day, setDay] = useState(today());
  const events = s.events.filter((e) => !branch || branch === e.branch);
  const a = s.approvals.filter(
    (a) => module === "approvals" || a.kind === "purchase",
  );
  const approvalRows = a.map((a) => [
    a.title,
    money(a.amount),
    a.status,
    <div className="actions" key={a.id}>
      {module === "approvals" && a.status === "Pendiente" && (
        <>
          <button
            className="button compact"
            onClick={() => commit((d) => decide(d, a.id, true))}
          >
            Aprobar
          </button>
          <button
            className="button outline compact"
            onClick={() => commit((d) => decide(d, a.id, false))}
          >
            Rechazar
          </button>
        </>
      )}
      {a.kind === "purchase" && a.status === "Aprobada" && (
        <button
          className="button compact"
          onClick={() => commit((d) => receive(d, a.id))}
        >
          Registrar recepción
        </button>
      )}
    </div>,
  ]);
  if (
    module === "approvals" ||
    module === "procurement" ||
    module === "suppliers"
  )
    return (
      <>
        {module !== "approvals" && (
          <Panel title="Solicitud de compra · Atelier Cristal / Riviera Atelier">
            <p>
              Lote de referencia del proveedor. La orden requiere aprobación
              antes de recibir unidades.
            </p>
            <form
              className="filters"
              onSubmit={(e) => {
                e.preventDefault();
                commit((d) => {
                  const p = d.products.find((p) => p.id === id);
                  if (!p || !Number.isInteger(qty) || qty < 1 || qty > 10000)
                    throw Error("Cantidad de compra inválida.");
                  if (
                    d.approvals.some(
                      (a) =>
                        a.kind === "purchase" &&
                        a.ref === id &&
                        ["Pendiente", "Aprobada"].includes(a.status),
                    )
                  )
                    return d;
                  return log(
                    {
                      ...d,
                      approvals: [
                        {
                          id: uid(),
                          ref: p.id,
                          title: "Reposición · " + p.name,
                          kind: "purchase",
                          qty,
                          amount: qty * p.cost,
                          status: "Pendiente",
                        },
                        ...d.approvals,
                      ],
                    },
                    "Solicitud de compra preparada",
                  );
                });
              }}
            >
              <label>
                Producto
                <select value={id} onChange={(e) => setId(e.target.value)}>
                  {s.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Unidades
                <input
                  type="number"
                  required
                  min={1}
                  max={10000}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                />
              </label>
              <button className="button">Solicitar compra</button>
              <Go to="approvals">Centro de aprobaciones</Go>
            </form>
          </Panel>
        )}
        <Panel
          title={
            module === "approvals"
              ? "Decisiones humanas · simulación"
              : "Compras y recepciones"
          }
        >
          <Table
            head={["Solicitud", "Impacto estimado", "Estado", "Acción"]}
            rows={approvalRows}
          />
        </Panel>
      </>
    );
  if (module === "finance" || module === "profitability") {
    const revenue = events.reduce((n, e) => n + e.revenue, 0),
      cost = events.reduce((n, e) => n + e.cost, 0);
    const productRows = s.products
      .map((p) => {
        const rented = events
          .flatMap((e) => e.lines)
          .filter((l) => l.product === p.id);
        const income = rented.reduce((n, l) => n + l.unit * l.qty, 0);
        const damage = s.incidents
          .filter((i) => i.product === p.id)
          .reduce((n, i) => n + i.amount, 0);
        return [
          p.name,
          p.stock,
          rented.reduce((n, l) => n + l.qty, 0),
          money(income),
          money(damage),
          money(income - damage),
        ] as const;
      })
      .sort((a, b) => b[2] - a[2]);
    return (
      <>
        <div className="metric-grid finance-metrics">
          {[
            ["Ingresos contractuales", revenue],
            ["Costos registrados", cost],
            ["Margen estimado", revenue - cost],
          ].map(([title, value]) => (
            <article className="metric" key={title}>
              <span>{title}</span>
              <strong>{money(Number(value))}</strong>
            </article>
          ))}
        </div>
        <Panel
          title="Margen por evento"
          action={
            <button
              className="button outline compact"
              onClick={() =>
                download("finanzas.csv", [
                  [
                    "Evento",
                    "Sucursal",
                    "Ingresos en centavos",
                    "Costos en centavos",
                  ],
                  ...events.map((e) => [e.name, e.branch, e.revenue, e.cost]),
                ])
              }
            >
              Exportar CSV
            </button>
          }
        >
          <Table
            head={["Evento", "Sucursal", "Ingresos", "Costos", "Margen"]}
            rows={events.map((e) => [
              e.name,
              e.branch,
              money(e.revenue),
              money(e.cost),
              money(e.revenue - e.cost),
            ])}
          />
        </Panel>
        {module === "profitability" && (
          <Panel title="Contribución bruta de los productos">
            <Table
              head={[
                "Producto",
                "Stock inicial",
                "Unidades alquiladas",
                "Ingresos",
                "Incidencias",
                "Contribución",
              ]}
              rows={productRows.map((row) => [...row])}
            />
          </Panel>
        )}
      </>
    );
  }
  if (module === "damages" || module === "maintenance")
    return (
      <Panel
        title="Incidencias y cuarentena"
        action={
          <Go to={module === "damages" ? "approvals" : "returns"}>
            {module === "damages" ? "Aprobaciones" : "Inspección y limpieza"}
          </Go>
        }
      >
        <Table
          head={["Evento", "Producto", "Faltantes", "Dañados", "Impacto"]}
          rows={s.incidents
            .filter((i) => i.missing || i.damaged)
            .map((i) => [
              s.events.find((e) => e.id === i.event)?.name,
              s.products.find((p) => p.id === i.product)?.name,
              i.missing,
              i.damaged,
              money(i.amount),
            ])}
        />
        <p>
          Las unidades dañadas permanecen bloqueadas en disponibilidad. El flujo
          de limpieza se completa desde la ficha del evento.
        </p>
      </Panel>
    );
  if (module === "warehouse")
    return (
      <>
        <div className="mini-grid">
          {warehouses.map((w) => (
            <Panel key={w} title={w}>
              <p>
                {s.products.filter((p) => p.warehouse === w).length} referencias
                asignadas
              </p>
              <Go to="picking">Ver preparación</Go>
            </Panel>
          ))}
        </div>
        <Panel title="Movimiento de inventario">
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const delta = Number(f.get("delta"));
              const note = String(f.get("note"));
              commit((d) => {
                if (
                  !Number.isSafeInteger(delta) ||
                  !delta ||
                  !d.products.some((p) => p.id === id)
                )
                  throw Error("Movimiento inválido.");
                const last = d.events.reduce(
                  (latest, e) => (e.date > latest ? e.date : latest),
                  today(),
                );
                if (delta < 0 && available(d, id, today(), last) < -delta)
                  throw Error("El ajuste afectaría existencias comprometidas.");
                return log(
                  {
                    ...d,
                    movements: [
                      { id: uid(), product: id, delta, note },
                      ...d.movements,
                    ],
                  },
                  "Movimiento · " + note,
                );
              });
            }}
          >
            <label>
              Producto
              <select value={id} onChange={(e) => setId(e.target.value)}>
                {s.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Variación de unidades
              <input
                name="delta"
                type="number"
                min={-10000}
                max={10000}
                required
              />
            </label>
            <label>
              Motivo
              <input name="note" required maxLength={120} />
            </label>
            <button className="button">Registrar ajuste</button>
          </form>
          <Table
            head={["SKU", "Unidades", "Motivo"]}
            rows={s.movements.map((m) => [m.product, m.delta, m.note])}
          />
        </Panel>
      </>
    );
  if (module === "vehicles" || module === "staff") {
    return (
      <Panel
        title={
          module === "vehicles"
            ? "Disponibilidad de flota"
            : "Disponibilidad y cobertura"
        }
      >
        <label>
          Fecha de trabajo
          <input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
          />
        </label>
        {module === "vehicles" ? (
          <>
            <Table
              head={["Vehículo", "Asignación", "Disponibilidad"]}
              rows={vehicles.map((v) => {
                const e = events.find(
                  (e) =>
                    e.date === day && e.vehicle === v && e.stage !== "Cerrado",
                );
                return [v, e?.name ?? "Libre", e ? "Ocupado" : "Disponible"];
              })}
            />
            <Go to="logistics">Planificar entrega</Go>
          </>
        ) : (
          <Table
            head={["Nombre", "Departamento", "Asignación", "Acción"]}
            rows={staff.map((p) => {
              const absent = s.absence.includes(p.id);
              const event = events.find(
                (e) =>
                  e.date === day && e.staff === p.id && e.stage !== "Cerrado",
              );
              return [
                p.name,
                p.team,
                absent ? "Ausente" : (event?.name ?? "Disponible"),
                <button
                  key={p.id}
                  className="button outline compact"
                  onClick={() =>
                    commit((d) =>
                      log(
                        {
                          ...d,
                          absence: absent
                            ? d.absence.filter((x) => x !== p.id)
                            : [...d.absence, p.id],
                        },
                        (absent ? "Regreso · " : "Ausencia · ") + p.name,
                      ),
                    )
                  }
                >
                  {absent ? "Restaurar disponibilidad" : "Marcar ausencia"}
                </button>,
              ];
            })}
          />
        )}
        {module === "staff" && s.absence.length > 0 && (
          <div className="notice">
            Cobertura sugerida:{" "}
            {staff
              .filter(
                (p) =>
                  !s.absence.includes(p.id) &&
                  !s.events.some((e) => e.date === day && e.staff === p.id),
              )
              .slice(0, 3)
              .map((p) => p.name)
              .join(", ")}
            . <Go to="events">Revisar asignaciones</Go>
          </div>
        )}
      </Panel>
    );
  }
  if (module === "crm" || module === "customers" || module === "inbox")
    return (
      <>
        <Panel
          title={
            module === "inbox"
              ? "Mensajes de demostración"
              : module === "crm"
                ? "Pipeline comercial"
                : "Contactos y actividad"
          }
        >
          <Table
            head={["Contacto", "Mensaje", "Clasificación", "Acción"]}
            rows={s.leads.map((l) => [
              l.name,
              l.body,
              l.stage,
              l.stage === "Proveedor" ? (
                <Go key={l.id} to="procurement">
                  Revisar reposición
                </Go>
              ) : (
                <select
                  aria-label={"Etapa de " + l.name}
                  key={l.id}
                  value={l.stage}
                  onChange={(e) => {
                    const stage = e.target.value;
                    commit((d) =>
                      log(
                        {
                          ...d,
                          leads: d.leads.map((x) =>
                            x.id === l.id ? { ...x, stage } : x,
                          ),
                        },
                        "Seguimiento comercial",
                      ),
                    );
                  }}
                >
                  {[
                    "Nuevo lead",
                    "Contactado",
                    "Consulta calificada",
                    "Propuesta enviada",
                    "Negociación",
                    "Aprobado",
                    "Perdido",
                    "Cliente recurrente",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ),
            ])}
          />
        </Panel>
        <QuoteAgent s={s} commit={commit} branch={branch} lead />
      </>
    );
  if (module === "knowledge" || module === "contracts")
    return (
      <Panel
        title={
          module === "knowledge"
            ? "Documentos y procedimientos ficticios"
            : "Plantillas operativas de demostración"
        }
      >
        <label>
          Buscar en documentos
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Ej. lavado, anticipos, faltantes"
          />
        </label>
        {documents
          .filter((d) =>
            d.join(" ").toLowerCase().includes(filter.toLowerCase()),
          )
          .map(([title, body]) => (
            <details key={title}>
              <summary>{title} · versión 1</summary>
              <p>{body}</p>
            </details>
          ))}
      </Panel>
    );
  if (module === "integrations")
    return (
      <div className="mini-grid">
        {providers.map((p) => (
          <Panel title={p} key={p}>
            <Badge>Configuración prevista</Badge>
            <p>
              {p === "WhatsApp Business"
                ? "Canal simulado disponible en el portal."
                : "Conexión de proveedor pendiente."}
            </p>
            {p === "WhatsApp Business" && (
              <Go to="customer-portal">Abrir simulación</Go>
            )}
          </Panel>
        ))}
      </div>
    );
  if (module === "audit")
    return (
      <Panel title="Actividad de la empresa activa">
        <Table
          head={["Fecha (UTC)", "Actividad"]}
          rows={s.audit.map((x) => [
            x.date.replace("T", " ").slice(0, 19),
            x.title,
          ])}
        />
      </Panel>
    );
  if (module === "agents")
    return (
      <div className="mini-grid">
        {agents.map((a, i) => (
          <Panel key={a} title={a}>
            <Badge>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].includes(i)
                ? "Reglas de demo"
                : "Rol previsto"}
            </Badge>
            <p>
              {
                [
                  "Selecciona consultas de dominio",
                  "Clasifica leads",
                  "Prepara borradores",
                  "Selecciona piezas",
                  "Verifica disponibilidad",
                  "Organiza pedidos",
                  "Valida recursos",
                  "Sugiere cobertura",
                  "Prepara reposiciones",
                  "Calcula márgenes",
                  "Clasifica mensajes",
                  "Calcula diferencias",
                  "Prioriza reparaciones",
                  "Propone segmentos",
                  "Prepara plantillas",
                  "Recupera documentos",
                  "Controla permisos",
                ][i]
              }
              .
            </p>
            <Go
              to={
                [
                  "copilot",
                  "crm",
                  "quotes",
                  "stylist",
                  "inventory",
                  "picking",
                  "logistics",
                  "staff",
                  "procurement",
                  "finance",
                  "inbox",
                  "damages",
                  "maintenance",
                  "marketing",
                  "contracts",
                  "knowledge",
                  "approvals",
                ][i]
              }
            >
              Ver módulo
            </Go>
          </Panel>
        ))}
      </div>
    );
  if (module === "automations")
    return (
      <Panel title="Workflows de demostración">
        <Table
          head={["Disparador", "Acción", "Resultado"]}
          rows={[
            [
              "Consulta comercial",
              "Clasificar y preparar cotización",
              <Go key="lead" to="inbox">
                Bandeja
              </Go>,
            ],
            [
              "Cotización aprobada",
              "Validar y reservar inventario",
              <Go key="quote" to="quotes">
                Cotizaciones
              </Go>,
            ],
            [
              "Evento confirmado",
              "Preparar pedido",
              <Go key="pick" to="picking">
                Preparación
              </Go>,
            ],
            [
              "Diferencia en devolución",
              "Preparar aprobación",
              <Go key="loss" to="returns">
                Devoluciones
              </Go>,
            ],
            [
              "Compra aprobada",
              "Recibir inventario",
              <Go key="buy" to="procurement">
                Compras
              </Go>,
            ],
          ]}
        />
        <Go to="audit">Consultar ejecuciones</Go>
      </Panel>
    );
  if (module === "branches")
    return (
      <Panel title="Reporte consolidado por sucursal">
        <Table
          head={["Sucursal", "Eventos", "Valor contractual", "Margen"]}
          rows={branches.map((b) => {
            const list = s.events.filter((e) => e.branch === b);
            return [
              b,
              list.length,
              money(list.reduce((n, e) => n + e.revenue, 0)),
              money(list.reduce((n, e) => n + e.revenue - e.cost, 0)),
            ];
          })}
        />
        <p>
          El selector superior filtra eventos, cotizaciones y finanzas. El
          inventario se filtra por depósito.
        </p>
      </Panel>
    );
  return (
    <Panel title="Seguimiento comercial">
      <p>
        {s.quotes.filter((q) => q.status === "Enviada").length} cotizaciones
        enviadas para revisar y{" "}
        {s.leads.filter((l) => l.stage === "Cliente recurrente").length}{" "}
        clientes recurrentes en el pipeline.
      </p>
      <Go to="crm">Gestionar segmentación</Go>
    </Panel>
  );
}
function Portal({ s, commit, branch }: Context) {
  const [name, setName] = useState(""),
    [date, setDate] = useState(""),
    [count, setCount] = useState(1);
  const favorites = s.products.filter((p) => s.favorites.includes(p.id));
  return (
    <>
      <Panel title="Tu selección de Maison Fleur">
        <p>
          Portal público de demostración. Las solicitudes quedan en este
          navegador.
        </p>
        <form
          className="filters"
          onSubmit={(e) => {
            e.preventDefault();
            commit(
              (d) =>
                createQuote(d, {
                  name: "Selección del portal",
                  customer: name,
                  date,
                  guests: count,
                  branch: branch || branches[0],
                  lines: favorites.map((p) => ({
                    product: p.id,
                    qty: 1,
                    unit: p.price,
                  })),
                }),
              "Solicitud preparada como cotización de demostración.",
            );
          }}
        >
          <label>
            Nombre
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={100}
            />
          </label>
          <label>
            Fecha
            <input
              value={date}
              onChange={(e) => setDate(e.target.value)}
              type="date"
              required
            />
          </label>
          <label>
            Invitados
            <input
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              type="number"
              min="1"
              required
            />
          </label>
          <button className="button" disabled={!favorites.length}>
            Solicitar cotización
          </button>
        </form>
        <p>
          {favorites.length} favoritos ·{" "}
          {favorites.map((p) => p.name).join(", ")}
        </p>
      </Panel>
      <QuoteAgent s={s} commit={commit} branch={branch} />
      <Catalog s={s} commit={commit} portal />
    </>
  );
}
const topNav = [
  "dashboard",
  "catalog",
  "collections",
  "calendar",
  "events",
  "quotes",
  "inventory",
  "logistics",
  "staff",
  "finance",
  "copilot",
];
export function Workspace({ module }: { module: string }) {
  const { s, ready, notice, setNotice, commit, switchOrg, reset } = useDemo();
  const [branch, setBranch] = useState(""),
    [menu, setMenu] = useState(false),
    [confirm, setConfirm] = useState(false),
    [version, setVersion] = useState(0);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() =>
      setBranch(sessionStorage.getItem(key + "-branch-" + s.tenant) ?? ""),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [s.tenant]);
  const ctx = { s, commit, branch };
  let content: ReactNode;
  if (!ready)
    content = (
      <div className="panel" role="status">
        Cargando la empresa de demostración…
      </div>
    );
  else if (module === "dashboard") content = <Dashboard {...ctx} />;
  else if (["catalog", "collections", "inventory"].includes(module))
    content = (
      <Catalog
        key={module}
        s={s}
        commit={commit}
        collectionView={module === "collections"}
        tableOnly={module === "inventory"}
      />
    );
  else if (module === "quotes") content = <Quotes {...ctx} />;
  else if (
    ["events", "calendar", "logistics", "picking", "returns"].includes(module)
  )
    content = <Events {...ctx} mode={module} />;
  else if (module === "stylist" || module === "moodboards")
    content = <Stylist {...ctx} boardsOnly={module === "moodboards"} />;
  else if (module === "copilot") content = <Copilot {...ctx} />;
  else if (module === "customer-portal") content = <Portal {...ctx} />;
  else if (module === "settings")
    content = (
      <Panel title="Datos y preferencias demo">
        <p>
          Empresa activa: {orgs[s.tenant]} · Moneda MXN · Español · Zona de
          referencia Riviera Maya.
        </p>
        <button className="button outline" onClick={() => setConfirm(true)}>
          Reiniciar esta empresa
        </button>
        {confirm && (
          <div className="notice">
            <p>
              Se borrarán los cambios y moodboards de esta empresa en el
              navegador.
            </p>
            <div className="actions">
              <button
                className="button"
                onClick={() => {
                  localStorage.removeItem(key + "-boards-" + s.tenant);
                  reset();
                  setConfirm(false);
                  setVersion((v) => v + 1);
                }}
              >
                Confirmar reinicio
              </button>
              <button
                className="button outline"
                onClick={() => setConfirm(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </Panel>
    );
  else content = <Operations {...ctx} module={module} />;
  return (
    <div className="workspace">
      <aside className={menu ? "sidebar shown" : "sidebar"}>
        <div className="side-brand">
          <Brand />
          <button
            className="icon-button sidebar-close"
            onClick={() => setMenu(false)}
            aria-label="Cerrar menú"
          >
            <X size={20} />
          </button>
        </div>
        <div className="side-org">
          <Flower2 size={20} />
          <div>
            <strong>{orgs[s.tenant]}</strong>
            <small>Luxury Event Rentals</small>
          </div>
        </div>
        <nav aria-label="Módulos de la demo">
          <div className="side-links">
            {topNav.map((m, i) => {
              const Icon = icons[i];
              return (
                <Link
                  className={m === module ? "active" : ""}
                  key={m}
                  href={"/demo/" + m}
                  aria-current={m === module ? "page" : undefined}
                  onClick={() => setMenu(false)}
                >
                  <Icon size={17} />
                  {labels[m]}
                </Link>
              );
            })}
          </div>
          {groups.map(([g, ...items]) => (
            <details key={g} open={items.includes(module)}>
              <summary>{g}</summary>
              <div className="side-links">
                {items
                  .filter((m) => !topNav.includes(m))
                  .map((m) => (
                    <Link
                      className={m === module ? "active" : ""}
                      key={m}
                      href={"/demo/" + m}
                      aria-current={m === module ? "page" : undefined}
                      onClick={() => setMenu(false)}
                    >
                      {labels[m]}
                    </Link>
                  ))}
              </div>
            </details>
          ))}
        </nav>
        <Link className="back-site" href="/">
          Volver al sitio <ArrowUpRight size={14} />
        </Link>
      </aside>
      <div className="workspace-main">
        <header className="workspace-top">
          <button
            className="icon-button sidebar-open"
            onClick={() => setMenu(true)}
            aria-label="Abrir menú"
          >
            <Menu size={23} />
          </button>
          <span className="crumb">
            Espacio de trabajo <span>/</span> {labels[module]}
          </span>
          <div>
            <select
              aria-label="Empresa"
              value={s.tenant}
              onChange={(e) => {
                switchOrg(e.target.value);
                setBranch("");
              }}
            >
              {Object.entries(orgs).map(([id, name]) => (
                <option value={id} key={id}>
                  {name}
                </option>
              ))}
            </select>
            <select
              aria-label="Sucursal activa"
              value={branch}
              onChange={(e) => {
                setBranch(e.target.value);
                sessionStorage.setItem(
                  key + "-branch-" + s.tenant,
                  e.target.value,
                );
              }}
            >
              <option value="">Todas las sucursales</option>
              {branches.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <Link
              className="top-sparkle"
              href="/demo/copilot"
              aria-label="Copiloto"
            >
              <Sparkles size={19} />
            </Link>
          </div>
        </header>
        <main className="workspace-content" key={s.tenant + version}>
          <div className="demo-banner">
            <span>
              <span className="status-dot" /> Modo demo · Datos ficticios
            </span>
            <Link href="/demo/settings">
              Configuración <ArrowUpRight size={13} />
            </Link>
          </div>
          {module !== "dashboard" && (
            <div className="page-heading">
              <span className="eyebrow">
                {orgs[s.tenant].toUpperCase()} · ESPACIO DE TRABAJO
              </span>
              <h1>{labels[module]}</h1>
            </div>
          )}
          {content}
        </main>
      </div>
      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button
            className="icon-button"
            onClick={() => setNotice("")}
            aria-label="Cerrar aviso"
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}
