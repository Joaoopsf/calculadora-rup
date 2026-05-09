"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { atividades } from "@/lib/rup";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Gauge, ChevronLeft, Loader2 } from "lucide-react";
import Link from "next/link";

const TOTAL_STEPS = 6;

const opcoesGrupo = {
  perfil: [
    "Engenheiro de obra",
    "Engenheiro recém-formado",
    "Estagiário de engenharia",
    "Construtor / proprietário",
    "Gestor de obras",
    "Outro",
  ],
  tipoObra: [
    "Residencial",
    "Comercial",
    "Industrial",
    "Reforma",
    "Outra",
  ],
  preocupacao: [
    "Atraso na obra",
    "Mão de obra cara",
    "Baixa produtividade",
    "Falta de controle",
    "Estouro de custo",
    "Não sei exatamente",
  ],
  controle: [
    "Sim, com sistema digital",
    "Sim, com planilha Excel",
    "De forma manual / verbal",
    "Não controlo produtividade",
  ],
};

type FormData = {
  perfil: string;
  tipoObra: string;
  preocupacao: string;
  controle: string;
  atividadeId: string;
  quantidade: string;
  trabalhadores: string;
  horasPorDia: string;
  dias: string;
  custoHora: string;
  cidade: string;
  nome: string;
  whatsapp: string;
  email: string;
};

const init: FormData = {
  perfil: "", tipoObra: "", preocupacao: "", controle: "", atividadeId: "",
  quantidade: "", trabalhadores: "", horasPorDia: "", dias: "",
  custoHora: "", cidade: "", nome: "", whatsapp: "", email: "",
};

function ChipGrid({
  options, value, onSelect,
}: { options: string[]; value: string; onSelect: (v: string) => void }) {
  return (
    <div className="grid gap-3">
      {options.map((op) => (
        <button
          key={op}
          onClick={() => onSelect(op)}
          className={cn(
            "w-full rounded-2xl border-2 px-5 py-4 text-left text-base font-medium transition-all duration-150 active:scale-95",
            value === op
              ? "border-slate-950 bg-slate-950 text-white"
              : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"
          )}
        >
          {op}
        </button>
      ))}
    </div>
  );
}

function Campo({
  label, placeholder, value, onChange, type = "text", inputMode, required, hint,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  inputMode?: React.InputHTMLAttributes<HTMLInputElement>["inputMode"];
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="text-sm font-semibold text-slate-700">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </span>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none transition-colors"
      />
      {hint && <span className="text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export default function DiagnosticoPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(init);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  function set(field: keyof FormData, value: string) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  const atSelecionada = atividades.find((a) => a.id === form.atividadeId);

  function next() { setStep((s) => Math.min(s + 1, TOTAL_STEPS)); }
  function back() { setStep((s) => Math.max(s - 1, 1)); setErro(""); }

  function autoNext(field: keyof FormData, value: string) {
    set(field, value);
    setTimeout(next, 200);
  }

  async function handleSubmit() {
    setErro("");
    if (!form.nome.trim() || !form.whatsapp.trim() || !form.quantidade || !form.trabalhadores || !form.horasPorDia || !form.dias) {
      setErro("Preencha os campos obrigatórios marcados com *");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/calcular", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantidade: Number(form.quantidade.replace(",", ".")),
          trabalhadores: Number(form.trabalhadores),
          horasPorDia: Number(form.horasPorDia.replace(",", ".")),
          dias: Number(form.dias),
          custoHora: form.custoHora ? Number(form.custoHora.replace(",", ".")) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro ao calcular");
      localStorage.setItem("rup_resultado", JSON.stringify(data));
      router.push(`/resultado?id=${data.id}`);
    } catch (e: unknown) {
      setErro(e instanceof Error ? e.message : "Erro ao enviar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-2xl items-center gap-4 px-4 py-3">
          <button onClick={step > 1 ? back : undefined} className={cn("text-slate-400 hover:text-slate-700 transition-colors", step === 1 && "invisible")}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-500">Etapa {step} de {TOTAL_STEPS}</span>
              <Link href="/" className="flex items-center gap-1.5 text-slate-400 hover:text-slate-700">
                <Gauge className="h-4 w-4" />
                <span className="text-xs font-bold">ObraRadar</span>
              </Link>
            </div>
            <Progress value={step} max={TOTAL_STEPS} />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Step 1: Perfil */}
        {step === 1 && (
          <div>
            <h2 className="mb-2 text-2xl font-black text-slate-950">Qual é o seu perfil?</h2>
            <p className="mb-6 text-slate-500">Selecione a opção que melhor te descreve.</p>
            <ChipGrid options={opcoesGrupo.perfil} value={form.perfil} onSelect={(v) => autoNext("perfil", v)} />
          </div>
        )}

        {/* Step 2: Tipo de obra */}
        {step === 2 && (
          <div>
            <h2 className="mb-2 text-2xl font-black text-slate-950">Qual tipo de obra?</h2>
            <p className="mb-6 text-slate-500">Selecione o tipo da obra que você está gerenciando.</p>
            <ChipGrid options={opcoesGrupo.tipoObra} value={form.tipoObra} onSelect={(v) => autoNext("tipoObra", v)} />
          </div>
        )}

        {/* Step 3: Preocupação */}
        {step === 3 && (
          <div>
            <h2 className="mb-2 text-2xl font-black text-slate-950">Qual sua maior preocupação hoje?</h2>
            <p className="mb-6 text-slate-500">Escolha o que mais tira o seu sono na obra.</p>
            <ChipGrid options={opcoesGrupo.preocupacao} value={form.preocupacao} onSelect={(v) => autoNext("preocupacao", v)} />
          </div>
        )}

        {/* Step 4: Controle */}
        {step === 4 && (
          <div>
            <h2 className="mb-2 text-2xl font-black text-slate-950">Você controla produtividade hoje?</h2>
            <p className="mb-6 text-slate-500">Como você acompanha o desempenho das equipes atualmente.</p>
            <ChipGrid options={opcoesGrupo.controle} value={form.controle} onSelect={(v) => autoNext("controle", v)} />
          </div>
        )}

        {/* Step 5: Atividade */}
        {step === 5 && (
          <div>
            <h2 className="mb-2 text-2xl font-black text-slate-950">Qual atividade deseja analisar?</h2>
            <p className="mb-6 text-slate-500">Escolha a atividade para calcular a RUP.</p>
            <div className="grid gap-2">
              {atividades.map((at) => (
                <button
                  key={at.id}
                  onClick={() => autoNext("atividadeId", at.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-2xl border-2 px-5 py-4 text-left transition-all duration-150 active:scale-95",
                    form.atividadeId === at.id
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-white text-slate-900 hover:border-slate-400"
                  )}
                >
                  <span className="font-medium">{at.nome}</span>
                  <span className={cn("text-sm", form.atividadeId === at.id ? "text-slate-400" : "text-slate-400")}>
                    {at.unidade}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 6: Calculadora + Contato */}
        {step === 6 && (
          <div>
            <h2 className="mb-1 text-2xl font-black text-slate-950">Dados da produção</h2>
            {atSelecionada && (
              <p className="mb-6 text-slate-500">
                Atividade: <strong className="text-slate-800">{atSelecionada.nome}</strong>
              </p>
            )}

            <div className="grid gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="mb-4 text-sm font-bold text-slate-500 uppercase tracking-wide">Produção</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo
                    label={`Quantidade executada (${atSelecionada?.unidade ?? "unid"})`}
                    placeholder="Ex: 40"
                    value={form.quantidade}
                    onChange={(v) => set("quantidade", v)}
                    inputMode="decimal"
                    required
                  />
                  <Campo
                    label="Nº de trabalhadores"
                    placeholder="Ex: 4"
                    value={form.trabalhadores}
                    onChange={(v) => set("trabalhadores", v)}
                    inputMode="numeric"
                    required
                  />
                  <Campo
                    label="Horas por trabalhador/dia"
                    placeholder="Ex: 8"
                    value={form.horasPorDia}
                    onChange={(v) => set("horasPorDia", v)}
                    inputMode="decimal"
                    required
                  />
                  <Campo
                    label="Número de dias"
                    placeholder="Ex: 3"
                    value={form.dias}
                    onChange={(v) => set("dias", v)}
                    inputMode="numeric"
                    required
                  />
                  <Campo
                    label="Custo médio por Hh (R$)"
                    placeholder="Ex: 35 (opcional)"
                    value={form.custoHora}
                    onChange={(v) => set("custoHora", v)}
                    inputMode="decimal"
                    hint="Se informado, calculamos o impacto financeiro"
                  />
                  <Campo
                    label="Cidade"
                    placeholder="Ex: Maringá"
                    value={form.cidade}
                    onChange={(v) => set("cidade", v)}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="mb-4 text-sm font-bold text-slate-500 uppercase tracking-wide">Seus dados</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Campo label="Seu nome" placeholder="João Paulo" value={form.nome} onChange={(v) => set("nome", v)} required />
                  <Campo label="WhatsApp" placeholder="(44) 99999-9999" value={form.whatsapp} onChange={(v) => set("whatsapp", v)} inputMode="tel" required />
                  <div className="sm:col-span-2">
                    <Campo label="E-mail" placeholder="seu@email.com (opcional)" value={form.email} onChange={(v) => set("email", v)} type="email" />
                  </div>
                </div>
              </div>

              {erro && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                  {erro}
                </div>
              )}

              <Button
                variant="emerald"
                size="lg"
                className="w-full"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Calculando...</>
                ) : (
                  "Calcular minha RUP"
                )}
              </Button>
              <p className="text-center text-xs text-slate-400">
                Seus dados não serão compartilhados com terceiros.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
