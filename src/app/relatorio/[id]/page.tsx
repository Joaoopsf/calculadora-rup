import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { calcularRUP, corSeveridade, fmt, moeda } from "@/lib/rup";
import { gerarDiagnostico } from "@/lib/diagnostico";
import { Badge } from "@/components/ui/badge";
import { PrintButton } from "@/components/PrintButton";
import { Gauge, AlertTriangle, CheckCircle2, TrendingUp, XCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Severidade } from "@/lib/rup";

export default async function RelatorioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await prisma.lead.findUnique({ where: { id } }).catch(() => null);

  if (!lead) notFound();
  if (!lead.pago) redirect(`/checkout?id=${id}`);

  const resultado = calcularRUP({
    atividadeId: lead.atividadeId,
    quantidade: lead.quantidade,
    trabalhadores: lead.trabalhadores,
    horasPorDia: lead.horasPorDia,
    dias: lead.dias,
    custoHora: lead.custoHora,
  });

  const diagnostico = gerarDiagnostico(lead.atividadeId, resultado);
  const cor = corSeveridade(resultado.severidade);

  const dataFormatada = new Date(lead.createdAt).toLocaleDateString("pt-BR", {
    day: "2-digit", month: "long", year: "numeric",
  });

  function StatusIcon({ s }: { s: Severidade }) {
    if (s === "NORMAL") return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
    if (s === "CRÍTICO") return <XCircle className="h-5 w-5 text-red-500" />;
    return <AlertTriangle className="h-5 w-5 text-orange-500" />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-4 py-4 print:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-950">
            <Gauge className="h-5 w-5" />
            <span className="font-black">ObraRadar</span>
          </Link>
          <PrintButton />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8 print:py-4">
        {/* Cabeçalho do relatório */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Relatório de Produtividade</p>
              <h1 className="mt-1 text-2xl font-black text-slate-950">{lead.atividadeNome}</h1>
              <p className="mt-1 text-sm text-slate-500">
                {lead.nome} · {dataFormatada}
                {lead.cidade && ` · ${lead.cidade}`}
              </p>
            </div>
            <Badge className={cn(cor.badge, "text-base px-5 py-2")}>
              <StatusIcon s={resultado.severidade} />
              {resultado.severidade}
            </Badge>
          </div>
        </div>

        {/* Métricas */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: "HH Total",          value: `${fmt(resultado.hhTotal)} Hh`,                       sub: `${lead.trabalhadores} trab × ${lead.horasPorDia}h × ${lead.dias} dias` },
            { label: "RUP Real",           value: `${fmt(resultado.rupReal)} Hh/${lead.unidade}`,       sub: `Referência: ${fmt(resultado.rupRef)} Hh/${lead.unidade}` },
            { label: "Desvio",             value: `${resultado.desvio > 0 ? "+" : ""}${fmt(resultado.desvio, 1)}%`, sub: "em relação à referência" },
            resultado.custoTotal != null
              ? { label: "Custo Total MO",   value: moeda(resultado.custoTotal),                          sub: `Custo unitário: ${resultado.custoUnitario != null ? moeda(resultado.custoUnitario) + `/${lead.unidade}` : "-"}` }
              : { label: "Custo Total MO",   value: "—",                                                  sub: "Custo por hora não informado" },
            resultado.perdaEstimativa != null && resultado.perdaEstimativa > 0
              ? { label: "Perda Estimada",   value: moeda(resultado.perdaEstimativa),                     sub: `${fmt(resultado.perdaHH)} Hh acima da referência` }
              : { label: "Perda Estimada",   value: resultado.perdaHH > 0 ? `${fmt(resultado.perdaHH)} Hh` : "—", sub: "Sem custo informado para cálculo" },
            { label: "Quantidade",         value: `${fmt(lead.quantidade, 0)} ${lead.unidade}`,         sub: "executada no período" },
          ].map(({ label, value, sub }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">{label}</p>
              <p className="text-xl font-black text-slate-950 break-words">{value}</p>
              <p className="text-xs text-slate-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        {/* Diagnóstico */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-slate-950" />
            <p className="font-black text-slate-950">Diagnóstico automático</p>
          </div>
          <p className="leading-8 text-slate-700">{diagnostico.resumo}</p>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5">
            <Info className="h-4 w-4 text-slate-400 flex-shrink-0" />
            <p className="text-xs text-slate-500">{diagnostico.confiabilidade}</p>
          </div>
        </div>

        {diagnostico.causas.length > 0 && (
          <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
            <p className="mb-4 font-black text-slate-950">Causas mais prováveis</p>
            <ul className="grid gap-3">
              {diagnostico.causas.map((c) => (
                <li key={c} className="flex items-start gap-3">
                  <AlertTriangle className="h-4 w-4 text-orange-400 flex-shrink-0 mt-1" />
                  <span className="text-slate-700">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <p className="mb-4 font-black text-slate-950">Ações recomendadas</p>
          <ol className="grid gap-3">
            {diagnostico.acoes.map((a, i) => (
              <li key={a} className="flex items-start gap-3">
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-950 text-xs font-black text-white">
                  {i + 1}
                </span>
                <span className="text-slate-700">{a}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Dados do lançamento */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <p className="mb-4 font-black text-slate-950">Dados do lançamento</p>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            {[
              ["Atividade", lead.atividadeNome],
              ["Quantidade executada", `${fmt(lead.quantidade, 0)} ${lead.unidade}`],
              ["Trabalhadores", String(lead.trabalhadores)],
              ["Horas por dia", `${fmt(lead.horasPorDia)} h`],
              ["Dias", String(lead.dias)],
              ["Custo médio Hh", lead.custoHora ? `R$ ${fmt(lead.custoHora, 2)}/Hh` : "Não informado"],
              ["Perfil", lead.perfil ?? "—"],
              ["Tipo de obra", lead.tipoObra ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-slate-50 py-2">
                <span className="text-slate-500">{k}</span>
                <span className="font-semibold text-slate-950 text-right ml-4">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Aviso técnico */}
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-500">
          <strong className="text-slate-700">Aviso técnico:</strong> este diagnóstico é estimativo, baseado em referências médias de produtividade. A RUP real pode variar conforme método executivo, equipe, logística e qualidade da medição. Para maior confiabilidade, acompanhe por no mínimo 6 lançamentos.
        </div>

        <div className="mt-8 text-center print:hidden">
          <Link href="/diagnostico" className="rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors">
            Analisar outra atividade
          </Link>
        </div>
      </div>
    </div>
  );
}
