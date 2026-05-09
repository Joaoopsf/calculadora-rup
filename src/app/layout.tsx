import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ObraRadar — Calculadora de Produtividade RUP",
  description: "Descubra se sua obra está perdendo dinheiro com mão de obra. Calcule a RUP real da sua equipe e receba um diagnóstico em minutos.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="bg-white text-slate-950 antialiased">{children}</body>
    </html>
  );
}
