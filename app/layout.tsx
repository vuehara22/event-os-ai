import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
        : "http://localhost:3000"),
  ),
  title: {
    default: "EventOS AI — Beautiful events. Brilliantly managed.",
    template: "%s | EventOS AI",
  },
  description:
    "La plataforma de gestión para empresas de renta, wedding planners y producción de eventos de lujo.",
  openGraph: {
    title: "EventOS AI",
    description: "Eventos inolvidables. Operaciones impecables.",
    images: ["/images/hero.jpg"],
    type: "website",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
