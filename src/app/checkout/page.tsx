"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Gauge, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Suspense } from "react";

function CheckoutConteudo() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = searchParams.get("id");
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const preco = Number(process.env.NEXT_PUBLIC_PRECO ?? 29.9);

  async function confirmar() {
    if (!id) return;
    setLoading(true);
    setErro("");
    try {
      const res = await fetch(`/api/checkout/${id}`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro no pagamento");
      router.push(`/relatorio/${id}`);
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : "Erro ao processar pagamento");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-950">
            <Gauge className="h-5 w-5" />
            <span className="font-black">ObraRadar</span>
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Pagamento seguro
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-2 text-2xl font-black text-slate-950">Relatório completo de produtividade</h1>
        <p className="mb-8 text-slate-500">Libere todas as métricas e o diagnóstico detalhado da sua obra.</p>

        {/* O que está incluso */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <p className="mb-4 font-black text-slate-950">O que você recebe</p>
          <ul className="grid gap-3">
            {[
              "RUP real calculada e RUP de referência",
              "HH total consumido na atividade",
              "Custo estimado de mão de obra",
              "Perda estimada em relação à referência",
              "Diagnóstico automático detalhado",
              "Causas mais prováveis do desvio",
              "Ações recomendadas para correção",
              "Nível de confiabilidade da análise",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="text-slate-700">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Resumo de pagamento */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <span className="text-slate-700">Relatório de produtividade RUP</span>
            <span className="font-bold text-slate-950">R$ {preco.toFixed(2).replace(".", ",")}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-black text-slate-950">Total</span>
            <span className="text-2xl font-black text-slate-950">R$ {preco.toFixed(2).replace(".", ",")}</span>
          </div>
        </div>

        {/* Método de pagamento — simulação */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6">
          <p className="mb-4 font-black text-slate-950">Forma de pagamento</p>
          <div className="grid gap-3">
            <div className="flex items-center gap-3 rounded-2xl border-2 border-slate-950 bg-slate-950 px-5 py-4 text-white">
              <div className="h-4 w-4 rounded-full border-2 border-white flex items-center justify-center">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>
              <span className="font-medium">Pix / Cartão de crédito</span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400 text-center">
            Integração com Stripe, Mercado Pago ou Pagar.me em breve.
            Por ora, clique em confirmar para simular o pagamento.
          </p>
        </div>

        {erro && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            {erro}
          </div>
        )}

        <Button
          variant="emerald"
          size="lg"
          className="w-full"
          onClick={confirmar}
          disabled={loading || !id}
        >
          {loading ? (
            <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processando...</>
          ) : (
            `Confirmar pagamento — R$ ${preco.toFixed(2).replace(".", ",")}`
          )}
        </Button>

        <p className="mt-4 text-center text-xs text-slate-400">
          Acesso imediato ao relatório após confirmação.
        </p>

        <div className="mt-6 text-center">
          <Link href={`/resultado?id=${id}`} className="text-sm text-slate-400 hover:text-slate-600 transition-colors">
            Voltar para o resultado
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-950" />
      </div>
    }>
      <CheckoutConteudo />
    </Suspense>
  );
}
