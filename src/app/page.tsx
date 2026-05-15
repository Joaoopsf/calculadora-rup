import Link from "next/link";
import { AlertTriangle, Calculator, CheckCircle2, ClipboardList, Gauge, TrendingDown } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
              <Gauge className="h-5 w-5" />
            </div>
            <div>
              <p className="font-black leading-none tracking-tight">ObraRadar</p>
              <p className="text-xs text-slate-400">Produtividade de Obra</p>
            </div>
          </div>
          <Link
            href="/diagnostico"
            className="rounded-2xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-300 transition-colors"
          >
            Calcular agora
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">
              <Calculator className="h-4 w-4" />
              Diagnóstico gratuito em minutos
            </div>
            <h1 className="text-4xl font-black leading-tight tracking-tight md:text-5xl lg:text-6xl">
              Descubra se sua obra está{" "}
              <span className="text-emerald-400">perdendo dinheiro</span>{" "}
              com mão de obra.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-300">
              Informe uma atividade, equipe e quantidade executada. A calculadora
              compara sua produtividade real com a referência e gera um diagnóstico
              em segundos.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/diagnostico"
                className="inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-8 py-4 text-base font-bold text-slate-950 hover:bg-emerald-300 transition-colors"
              >
                Começar diagnóstico
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-transparent px-8 py-4 text-base text-white hover:bg-white/10 transition-colors"
              >
                Como funciona
              </a>
            </div>
          </div>

          {/* Sample card */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <p className="mb-4 text-sm font-semibold text-slate-400">Exemplo de diagnóstico</p>
            <div className="grid gap-4">
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-800">CRÍTICO</span>
                  <AlertTriangle className="h-5 w-5 text-red-400" />
                </div>
                <p className="mt-3 text-2xl font-black">+38%</p>
                <p className="mt-1 text-sm text-slate-400">acima da RUP de referência</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
                  <p className="text-xs text-slate-500">RUP Real</p>
                  <p className="mt-1 text-lg font-black">1,20</p>
                  <p className="text-xs text-slate-500">Hh/m²</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
                  <p className="text-xs text-slate-500">Referência</p>
                  <p className="mt-1 text-lg font-black">0,87</p>
                  <p className="text-xs text-slate-500">Hh/m²</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
                  <p className="text-xs text-slate-500">Perda est.</p>
                  <p className="mt-1 text-lg font-black text-red-400">R$ 840</p>
                  <p className="text-xs text-slate-500">em HH</p>
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-4">
                <p className="text-xs font-semibold text-slate-400">Ação recomendada</p>
                <p className="mt-1 text-sm text-slate-300">Revisar dimensionamento da equipe e verificar retrabalho na atividade.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Social proof */}
        <section className="border-y border-white/10 bg-white/5 px-4 py-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-8 text-center">
            <div>
              <p className="text-3xl font-black text-emerald-400">61</p>
              <p className="text-sm text-slate-400">atividades disponíveis</p>
            </div>
            <div className="hidden h-8 w-px bg-white/10 sm:block" />
            <div>
              <p className="text-3xl font-black text-emerald-400">4</p>
              <p className="text-sm text-slate-400">níveis de severidade</p>
            </div>
            <div className="hidden h-8 w-px bg-white/10 sm:block" />
            <div>
              <p className="text-3xl font-black text-emerald-400">100%</p>
              <p className="text-sm text-slate-400">baseado em referências técnicas</p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="como-funciona" className="bg-slate-100 px-4 py-20 text-slate-950">
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 text-center">
              <h2 className="text-3xl font-black md:text-4xl">Como funciona</h2>
              <p className="mt-3 text-slate-600">Diagnóstico em 3 passos simples</p>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { icon: ClipboardList, step: "1", title: "Informe a produção", desc: "Responda um quiz rápido sobre seu perfil e escolha a atividade que quer analisar." },
                { icon: TrendingDown, step: "2", title: "Calcule a RUP", desc: "Informe equipe, horas e quantidade executada. O motor calcula a RUP real automaticamente." },
                { icon: CheckCircle2, step: "3", title: "Receba o diagnóstico", desc: "Veja o status da atividade, o desvio em relação à referência e as ações recomendadas." },
              ].map(({ icon: Icon, step, title, desc }) => (
                <div key={step} className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white">
                      <span className="text-sm font-black">{step}</span>
                    </div>
                    <Icon className="h-6 w-6 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-black">{title}</h3>
                  <p className="mt-2 text-slate-600 leading-7">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-slate-950 px-4 py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-black text-white md:text-4xl">
              Sua equipe está performando dentro do esperado?
            </h2>
            <p className="mt-4 text-lg text-slate-400">
              Descubra agora em menos de 3 minutos. Sem cadastro, sem compromisso.
            </p>
            <Link
              href="/diagnostico"
              className="mt-8 inline-flex items-center justify-center rounded-2xl bg-emerald-400 px-10 py-5 text-lg font-bold text-slate-950 hover:bg-emerald-300 transition-colors"
            >
              Calcular minha RUP gratuitamente
            </Link>
          </div>
        </section>

        {/* Technical note */}
        <section className="bg-slate-100 px-4 py-8 text-slate-950">
          <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white p-6 text-sm leading-7 text-slate-500">
            <strong className="text-slate-700">Aviso técnico:</strong> os valores são estimativos, baseados em referências médias de produtividade. A RUP real pode variar conforme método executivo, equipe, logística, altura de serviço e qualidade da medição. Para diagnóstico confiável, acompanhe a produtividade por vários dias e atividades.
          </div>
        </section>
      </main>
    </div>
  );
}
