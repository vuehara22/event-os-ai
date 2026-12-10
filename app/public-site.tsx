"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Layers3,
  Menu,
  PackageCheck,
  Sparkles,
  X,
} from "lucide-react";
import { features, plans, providers } from "../lib/content";
import { seed, money } from "../lib/domain";
const photo = (name: string) => "/images/" + name + ".jpg";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="EventOS AI, inicio">
      <span className="brand-mark">✧</span>
      <span>
        EventOS <i>AI</i>
      </span>
    </Link>
  );
}
function Header({
  en = false,
  language,
}: {
  en?: boolean;
  language?: () => void;
}) {
  const [menu, setMenu] = useState(false);
  return (
    <header className="site-head">
      <div className="site-bar">
        <Brand />
        <nav
          className={menu ? "public-nav open" : "public-nav"}
          aria-label="Principal"
        >
          {[
            ["platform", en ? "Platform" : "Plataforma"],
            ["solutions", en ? "Solutions" : "Soluciones"],
            ["pricing", en ? "Pricing" : "Planes"],
            ["integrations", en ? "Integrations" : "Integraciones"],
          ].map(([path, label]) => (
            <Link key={path} href={"/" + path}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="head-actions">
          {language && (
            <button
              className="language"
              onClick={language}
              aria-label="Cambiar idioma"
            >
              {en ? "ES" : "EN"}
            </button>
          )}
          <Link className="button compact" href="/demo">
            {en ? "Explore demo" : "Explorar demo"} <ArrowUpRight size={15} />
          </Link>
          <button
            className="menu-toggle"
            aria-label="Menú"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <div>
          <Brand />
          <p>Gestión inteligente para eventos extraordinarios.</p>
        </div>
        <div>
          <Link href="/platform">Plataforma</Link>
          <Link href="/catalog">Catálogo</Link>
          <Link href="/contact">Contacto</Link>
        </div>
        <p>
          Creado por <a href="https://valeriauehara.com">Valeria Uehara ↗</a>
          <br />
          Independent AI Product Engineer
        </p>
      </div>
    </footer>
  );
}
function Features() {
  return (
    <div className="feature-grid">
      {features.map(([n, title, desc, route, image]) => (
        <article key={route} className="feature-card">
          <Link href={"/demo/" + route}>
            <img src={photo(image)} alt="" loading="lazy" />
            <div>
              <span className="eyebrow">MÓDULO {n}</span>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span className="text-link">
                Explorar módulo <ArrowUpRight size={16} />
              </span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
function Pricing() {
  return (
    <div className="pricing-grid">
      {plans.map(([name, setup, month, detail], i) => (
        <article className={i === 2 ? "plan featured" : "plan"} key={name}>
          <h3>{name}</h3>
          <p>{detail}</p>
          <span>Implementación desde USD {setup}</span>
          <strong>
            {i === 3 ? month : `$${month}`}
            {i !== 3 && <small> USD / mes</small>}
          </strong>
          <Link
            className={i === 2 ? "button" : "button outline"}
            href={"/contact?plan=" + name}
          >
            Consultar <ArrowRight size={15} />
          </Link>
        </article>
      ))}
    </div>
  );
}
function ROI() {
  const [values, set] = useState([
    12, 6000, 42, 24, 400, 240, 9, 1200, 399, 6500,
  ]);
  const [
    events,
    rate,
    hours,
    wage,
    breaks,
    missing,
    lost,
    logistics,
    monthly,
    setup,
  ] = values;
  const savings =
    hours * wage * 0.35 + (breaks + missing) * 0.2 + logistics * 0.08;
  const extra = Math.min(lost, events) * 0.08 * rate * 0.3;
  const net = savings + extra - monthly;
  return (
    <div className="roi">
      <div className="form-grid">
        {[
          "Eventos al mes",
          "Ingreso por evento (USD)",
          "Horas administrativas al mes",
          "Costo por hora (USD)",
          "Roturas al mes (USD)",
          "Faltantes al mes (USD)",
          "Cotizaciones sin convertir",
          "Logística al mes (USD)",
          "Suscripción (USD/mes)",
          "Implementación (USD)",
        ].map((x, i) => (
          <label key={x}>
            {x}
            <input
              type="number"
              min={0}
              value={values[i]}
              onChange={(e) =>
                set(
                  values.map((v, j) =>
                    i === j ? Math.max(0, Number(e.target.value)) : v,
                  ),
                )
              }
            />
          </label>
        ))}
      </div>
      <div className="roi-result">
        <span className="eyebrow">ESTIMACIÓN MENSUAL</span>
        <h3>{money(Math.round(net * 100), "en-US", "USD")}</h3>
        <p>Beneficio neto después de suscripción</p>
        <p>
          Ahorros {money(Math.round(savings * 100), "en-US", "USD")} · Margen
          adicional {money(Math.round(extra * 100), "en-US", "USD")}
        </p>
        <p>
          Recuperación{" "}
          {net > 0
            ? `${(setup / net).toFixed(1)} meses`
            : "sin recuperación en este escenario"}
        </p>
        <small>
          Supuestos editables en el escenario. Se estima 35% menos tiempo
          administrativo, 20% menos pérdidas, 8% menos costo logístico y 8% de
          recuperación de oportunidades, con margen del 30%.
        </small>
      </div>
    </div>
  );
}
export function Landing() {
  const [en, setEn] = useState(false);
  return (
    <>
      <Header en={en} language={() => setEn(!en)} />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-inner">
              <span className="hero-kicker">
                <Sparkles size={15} />{" "}
                {en
                  ? "THE OPERATING SYSTEM FOR LUXURY EVENTS"
                  : "EL SISTEMA OPERATIVO PARA EVENTOS DE LUJO"}
              </span>
              <h1>
                {en ? (
                  <>
                    Beautiful events.
                    <br />
                    <em>
                      Brilliantly
                      <br /> managed.
                    </em>
                  </>
                ) : (
                  <>
                    Eventos
                    <br />
                    inolvidables.
                    <br />
                    <em>
                      Operaciones
                      <br />
                      impecables.
                    </em>
                  </>
                )}
              </h1>
              <p>
                {en
                  ? "The intelligent operating system for luxury event rentals, wedding professionals and event production companies."
                  : "La plataforma inteligente para empresas de renta premium, wedding planners y equipos de producción de eventos."}
              </p>
              <div className="hero-actions">
                <Link className="button" href="/demo">
                  {en ? "Explore live demo" : "Explorar demo"}{" "}
                  <ArrowUpRight size={18} />
                </Link>
                <Link className="button outline" href="/contact">
                  {en ? "Request a private demo" : "Solicitar demo privada"}
                </Link>
              </div>
              <Link href="#plataforma" className="discover">
                <ArrowDown size={15} />
                {en ? "Discover the platform" : "Descubrir la plataforma"}
              </Link>
            </div>
          </div>
          <div className="hero-photo">
            <img
              src={photo("hero")}
              alt="Mesa de boda con cristalería, flores y luz cálida"
              fetchPriority="high"
            />
            <div className="image-caption">
              <span>✧</span>
              <div>
                <strong>Maison Fleur</strong>
                <small>LUXURY EVENT RENTALS · RIVIERA MAYA</small>
              </div>
            </div>
          </div>
        </section>
        <div className="ribbon">
          <div className="wrap ribbon-inner">
            <span>
              <PackageCheck /> Inventario por fecha
            </span>
            <span>
              <Layers3 /> Cotizaciones inteligentes
            </span>
            <span>
              <CalendarDays /> Logística coordinada
            </span>
            <span>
              <Sparkles /> Agentes especializados
            </span>
          </div>
        </div>
        <section id="plataforma" className="wrap section">
          <div className="section-title">
            <span className="eyebrow">
              DE LA PRIMERA CONSULTA AL ÚLTIMO RETIRO
            </span>
            <h2>
              Toda tu operación.
              <br />
              <em>En perfecta armonía.</em>
            </h2>
            <p>
              Cotizaciones dispersas, inventario incierto y entregas que cambian
              de horario. Reúne cada decisión en el mismo espacio para que
              ventas, almacén y logística trabajen con la misma información.
            </p>
          </div>
          <Features />
        </section>
        <section className="editorial-band">
          <div className="wrap band-grid">
            <div>
              <span className="eyebrow">OPERACIONES CONECTADAS</span>
              <h2>
                Más claridad, <em>en cada evento.</em>
              </h2>
            </div>
            <div>
              <p>
                Consulta tus sucursales y depósitos, revisa aprobaciones y sigue
                cada paso de la preparación al cierre financiero.
              </p>
              <div className="inline-links">
                <Link href="/demo/automations">
                  Automatizaciones <ArrowUpRight size={14} />
                </Link>
                <Link href="/demo/branches">
                  Multiempresa <ArrowUpRight size={14} />
                </Link>
                <Link href="/integrations">
                  Integraciones <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="section wrap" id="roi">
          <div className="section-title">
            <span className="eyebrow">RENTABILIDAD</span>
            <h2>
              Calcula el retorno <em>para tu negocio.</em>
            </h2>
          </div>
          <ROI />
        </section>
        <section className="section wrap" id="planes">
          <div className="section-title">
            <span className="eyebrow">PROPUESTAS COMERCIALES INICIALES</span>
            <h2>
              Un plan para cada <em>etapa.</em>
            </h2>
          </div>
          <Pricing />
        </section>
        <section className="section wrap faq">
          <h2>Preguntas frecuentes</h2>
          {[
            [
              "¿Necesito una cuenta para explorar?",
              "Puedes usar la demo de Maison Fleur sin registro. El navegador conserva los datos ficticios hasta que los reinicies.",
            ],
            [
              "¿La demo envía mensajes o cobra anticipos?",
              "Los canales, las aprobaciones y los pagos se representan en modo simulado.",
            ],
            [
              "¿Cómo se calcula la disponibilidad?",
              "Se comparan las reservas superpuestas y se considera una ventana de preparación, inspección y limpieza.",
            ],
            [
              "¿Puedo operar con varias sucursales?",
              "La demo incluye sucursales, depósitos y dos espacios ficticios con estados independientes en el navegador.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <section className="closing">
          <span className="eyebrow">DEMOSTRACIÓN PRIVADA</span>
          <h2>
            Transform your event business
            <br />
            <em>with intelligent automation.</em>
          </h2>
          <Link className="button" href="/contact">
            Solicitar demostración <ArrowUpRight size={17} />
          </Link>
        </section>
      </main>
      <Footer />
    </>
  );
}
const publicProducts = seed("maison", "2026-12-10").products;
function PublicCatalog() {
  const [filter, setFilter] = useState("");
  const [category, setCategory] = useState("");
  const list = publicProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()) &&
      (!category || category === p.category),
  );
  return (
    <>
      <div className="filters">
        <input
          aria-label="Buscar productos"
          placeholder="Buscar una pieza"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <select
          aria-label="Categoría"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {[...new Set(publicProducts.map((p) => p.category))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="product-grid">
        {list.slice(0, 24).map((p) => (
          <article className="product" key={p.id}>
            <img
              loading="lazy"
              src={photo(p.image)}
              alt="Fotografía editorial de inspiración"
            />
            <div>
              <small>
                {p.category} · {p.collection}
              </small>
              <h3>{p.name}</h3>
              <p>{money(p.price)} MXN / evento</p>
              <Link href="/demo/customer-portal" className="text-link">
                Seleccionar en portal <ChevronRight size={14} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p>{list.length} referencias. Explora el catálogo integral en la demo.</p>
    </>
  );
}
function Contact() {
  const [brief, setBrief] = useState("");
  return (
    <div className="contact-grid">
      <div>
        <h2>Conversemos sobre tu operación.</h2>
        <p>
          Prepara un resumen para compartir con Valeria Uehara a través de su
          sitio profesional.
        </p>
        <a href="https://valeriauehara.com" className="text-link">
          valeriauehara.com <ArrowUpRight size={16} />
        </a>
      </div>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setBrief(
            [...form.entries()].map(([k, v]) => k + " — " + v).join("\n"),
          );
        }}
      >
        <div className="form-grid">
          {[
            "Nombre",
            "Empresa",
            "Email",
            "WhatsApp",
            "País",
            "Ciudad",
            "Cantidad de empleados",
            "Cantidad de depósitos",
            "Eventos mensuales",
            "Tipo de mobiliario",
            "Sistema actual",
            "Principales problemas",
          ].map((field, i) => (
            <label key={field}>
              {field}
              <input
                name={field}
                required={i < 3}
                type={
                  i === 2
                    ? "email"
                    : i === 3
                      ? "tel"
                      : i >= 6 && i <= 8
                        ? "number"
                        : "text"
                }
                min={i >= 6 && i <= 8 ? 0 : undefined}
                maxLength={180}
              />
            </label>
          ))}
        </div>
        <label>
          Mensaje
          <textarea name="Mensaje" maxLength={1500} />
        </label>
        <button className="button" type="submit">
          Preparar solicitud <ArrowRight size={16} />
        </button>
        {brief && (
          <div className="notice">
            <p>
              Resumen preparado. Puedes copiarlo y abrir el sitio de Valeria
              para contactarla.
            </p>
            <textarea
              aria-label="Resumen de la solicitud"
              readOnly
              value={brief}
            />
            <a href="https://valeriauehara.com" className="text-link">
              Abrir sitio de Valeria <ArrowUpRight size={15} />
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
const headings: Record<string, [string, string]> = {
  platform: [
    "Tu operación, en un solo lugar",
    "Herramientas conectadas para gestionar ventas, inventario y operaciones desde una misma plataforma.",
  ],
  solutions: [
    "Diseñado para eventos extraordinarios",
    "Desde estudios de wedding planning hasta empresas de renta con varios depósitos.",
  ],
  pricing: [
    "Planes para cada etapa",
    "Propuestas comerciales iniciales en dólares estadounidenses.",
  ],
  integrations: [
    "Conecta tu operación",
    "Explora los proveedores contemplados para una configuración conectada.",
  ],
  contact: [
    "Transform your event business",
    "Solicita una demostración privada de EventOS AI.",
  ],
  catalog: [
    "El catálogo de Maison Fleur",
    "Piezas ficticias de Riviera Maya. Las fotografías representan inspiración editorial.",
  ],
};
export function PublicPage({ page }: { page: string }) {
  const [title, desc] = headings[page];
  return (
    <>
      <Header />
      <main>
        <section className="subhero">
          <div className="wrap">
            <Link href="/" className="text-link">
              Inicio <ChevronRight size={14} />
            </Link>
            <h1>{title}</h1>
            <p>{desc}</p>
          </div>
        </section>
        <section className="wrap section">
          {page === "platform" && <Features />}
          {page === "solutions" && (
            <div className="feature-grid">
              {[
                "Renta de mobiliario",
                "Wedding planners",
                "Producción & catering",
              ].map((t, i) => (
                <article className="feature-card" key={t}>
                  <img src={photo(["table", "romance", "garden"][i])} alt="" />
                  <div>
                    <h3>{t}</h3>
                    <p>
                      {
                        [
                          "Controla existencias y logística por fecha.",
                          "Diseña propuestas visuales y cotiza desde el catálogo.",
                          "Coordina equipos, costos y entregas simultáneas.",
                        ][i]
                      }
                    </p>
                    <Link className="text-link" href="/demo">
                      Explorar demo <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
          {page === "pricing" && (
            <>
              <Pricing />
              <h2>Calculadora de retorno</h2>
              <ROI />
            </>
          )}
          {page === "integrations" && (
            <div className="mini-grid">
              {providers.map((p) => (
                <article className="panel" key={p}>
                  <h3>{p}</h3>
                  <p>Configuración prevista</p>
                  <Link className="text-link" href="/demo/integrations">
                    Ver estado <ArrowUpRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          )}
          {page === "contact" && <Contact />}
          {page === "catalog" && <PublicCatalog />}
        </section>
      </main>
      <Footer />
    </>
  );
}
