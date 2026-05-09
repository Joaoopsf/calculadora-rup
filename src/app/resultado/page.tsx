"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Gauge, Lock, AlertTriangle, CheckCircle2, TrendingUp, ArrowRight } from "lucide-react";
import { corSeveridade, fmt } from "@/lib/rup";
import type { Severidade } from "@/lib/rup";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

interface ResultadoData {
  id: string;
  severidade: Severidade;
  desvio: number;
  rupReal: number;
  rupRef: number;
  hhTotal: number;
  atividadeNome: string;
  unidade: string;
}

function mensagemPrincipal(s: Severidade, desvio: number): { titulo: string; corpo: string } {
  if (s === "NORMAL") return {
    titulo: "Produtividade dentro do esperado.",
    corpo: "A atividade está alinhada com a referência média. Sinal positivo para a gestão da equipe.",
  };
  if (s === "VERIFICAR") return {
    titulo: "Produtividade muito acima do esperado.",
    corpo: "Verifique a medição — pode haver erro de lançamento ou a equipe é excepcionalmente produtiva.",
  };
  const pct = Math.abs(desvio).toFixed(0);
  if (s === "ATENÇÃO") return {
    titulo: "Sinal de atenção na produtividade.",
    corpo: `A atividade está ${pct}% acima da referência. Acompanhe por mais dias antes de agir.`,
  };
  if (s === "ALERTA") return {
    titulo: "Alerta de produtividade detectado.",
    corpo: `Desvio de ${pct}% acima da referência. A equipe pode estar abaixo do desempenho esperado.`,
  };
  return {
    titulo: "Perda crítica de produtividade identificada.",
    corpo: `Desvio de ${pct}% acima da referência. Há risco real de estouro de custo de mão de obra.`,
  };
}

function ResultadoConteudo() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  const [data, setData] = useState<ResultadoData | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("rup_resultado");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (!id || parsed.id === id) { setData(parsed); return; }
      } catch { /* ignore */ }
    }
    if (!id) router.push("/diagnostico");
  }, [id, router]);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-950" />
      </div>
    );
  }

  const cor = corSeveridade(data.severidade);
  const msg = mensagemPrincipal(data.severidade, data.desvio);
  const mostrarAlerta = data.severidade !== "NORMAL" && data.severidade !== "VERIFICAR";

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-950">
            <Gauge className="h-5 w-5" />
            <span className="font-black">ObraRadar</span>
          </Link>
          <span className="text-sm text-slate-500">Diagnóstico concluído</span>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Badge de status */}
        <div className="mb-6 text-center">
          <Badge className={cn(cor.badge, "text-base px-5 py-2 rounded-full")}>{data.severidade}</Badge>
        </div>

        {/* Mensagem principal */}
        <div className={cn("mb-6 rounded-3xl border p-6", mostrarAlerta ? "border-orange-200 bg-orange-50" : "border-emerald-200 bg-emerald-50")}>
          <div className="mb-2 flex items-center gap-2">
            {mostrarAlerta
              ? <AlertTriangle className="h-5 w-5 text-orange-500" />
              : <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
            <p className="font-black text-slate-950">{msg.titulo}</p>
          </div>
          <p className="text-slate-700 leading-7">{msg.corpo}</p>
        </div>

        {/* Atividade analisada */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Atividade analisada</p>
          <p className="font-black text-slate-950">{data.atividadeNome}</p>
        </div>

        {/* Métricas — parcialmente bloqueadas */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="font-black text-slate-950">Resultado da análise</p>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <Lock className="h-3.5 w-3.5" /> Relatório completo bloqueado
            </div>
          </div>

          {/* Desvio — livre */}
          <div className="mb-4 rounded-2xl bg-slate-50 p-5">
            <p className="text-xs font-semibold text-slate-500 mb-1">Desvio em relação à referência</p>
            <p className={cn("text-3xl font-black", data.desvio > 0 ? "text-red-600" : "text-emerald-600")}>
              {data.desvio > 0 ? "+" : ""}{fmt(data.desvio, 1)}%
            </p>
            <p className="text-xs text-slate-400 mt-1">
              RUP real: {fmt(data.rupReal)} Hh/{data.unidade} · Referência: {fmt(data.rupRef)} Hh/{data.unidade}
            </p>
          </div>

          {/* Demais métricas — bloqueadas */}
          <div className="grid gap-3 sm:grid-cols-3">
            {["HH total", "Custo estimado", "Perda estimada"].map((label) => (
              <div key={label} className="relative rounded-2xl bg-slate-50 p-4 overflow-hidden">
                <p className="text-xs font-semibold text-slate-400 mb-1">{label}</p>
                <div className="text-2xl font-black text-slate-300 blur-sm select-none">R$ 0.000</div>
                <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-[2px]">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Oferta */}
        <div className="rounded-3xl border-2 border-slate-950 bg-slate-950 p-6 text-white">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-400" />
            <p className="font-black text-lg">Relatório completo de produtividade</p>
          </div>
          <p className="text-slate-300 mb-5 leading-7">
            Libere todas as métricas, o diagnóstico detalhado, as causas mais prováveis e as ações recomendadas para sua equipe.
          </p>
          <ul className="mb-6 grid gap-2 text-sm text-slate-300">
            {[
              "RUP real e referência detalhadas",
              "HH total e custo estimado",
              "Perda estimada em reais",
              "Diagnóstico automático completo",
              "Causas mais prováveis",
              "Ações recomendadas",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-slate-400">Valor do relatório</p>
              <p className="text-3xl font-black text-emerald-400">
                R$ {Number(process.env.NEXT_PUBLIC_PRECO ?? 29.9).toFixed(2).replace(".", ",")}
              </p>
            </div>
            <p className="text-xs text-slate-400 max-w-32 text-right">Acesso imediato após pagamento</p>
          </div>
          <Link href={`/checkout?id=${data.id}`}>
            <Button variant="emerald" size="lg" className="w-full">
              Liberar meu relatório completo
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <p className="mt-3 text-center text-xs text-slate-500">Pagamento seguro via Pix ou cartão</p>
        </div>

        <div className="mt-6 text-center">
          <Link href="/diagnostico" className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
            Analisar outra atividade
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ResultadoPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-950" />
      </div>
    }>
      <ResultadoConteudo />
    </Suspense>
  );
}
