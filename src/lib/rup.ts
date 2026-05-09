export const atividades = [
  { id: "ALV_VED_CER",    nome: "Alvenaria de vedação em bloco cerâmico",  unidade: "m²", rup: 1.1   },
  { id: "CHAP_INT",       nome: "Chapisco interno",                         unidade: "m²", rup: 0.139 },
  { id: "CHAP_FAC",       nome: "Chapisco de fachada",                      unidade: "m²", rup: 0.274 },
  { id: "EMB_INT",        nome: "Emboço interno para cerâmica",             unidade: "m²", rup: 0.894 },
  { id: "REV_ARG_INT",    nome: "Reboco / massa única interna",             unidade: "m²", rup: 0.87  },
  { id: "CONTRA",         nome: "Contrapiso",                               unidade: "m²", rup: 0.53  },
  { id: "PISO_CER_INT",   nome: "Piso cerâmico interno",                    unidade: "m²", rup: 0.8   },
  { id: "PISO_PORC_60",   nome: "Porcelanato 60x60",                        unidade: "m²", rup: 0.64  },
  { id: "REV_CER_PAREDE", nome: "Revestimento cerâmico de parede",          unidade: "m²", rup: 0.949 },
  { id: "PINT_LATEX_2D",  nome: "Pintura látex acrílica 2 demãos",          unidade: "m²", rup: 0.218 },
  { id: "FORMA_PIL",      nome: "Forma de pilares",                         unidade: "m²", rup: 1.349 },
  { id: "FORMA_VIGA",     nome: "Forma de vigas",                           unidade: "m²", rup: 1.548 },
  { id: "FORMA_LAJE",     nome: "Forma de lajes",                           unidade: "m²", rup: 0.938 },
  { id: "ARM_MONT",       nome: "Armação",                                  unidade: "kg", rup: 0.061 },
  { id: "CONC_PIL",       nome: "Concretagem de pilares",                   unidade: "m³", rup: 1.0   },
  { id: "CONC_VL",        nome: "Concretagem de vigas e lajes",             unidade: "m³", rup: 0.9   },
] as const;

export type AtividadeId = typeof atividades[number]["id"];
export type Severidade = "NORMAL" | "ATENÇÃO" | "ALERTA" | "CRÍTICO" | "VERIFICAR";

export interface ResultadoRUP {
  hhTotal: number;
  rupReal: number;
  rupRef: number;
  desvio: number;
  severidade: Severidade;
  custoTotal: number | null;
  custoUnitario: number | null;
  perdaHH: number;
  perdaEstimativa: number | null;
}

export interface EntradaCalculo {
  quantidade: number;
  trabalhadores: number;
  horasPorDia: number;
  dias: number;
  custoHora: number | null;
  atividadeId: string;
}

export function calcularRUP(e: EntradaCalculo): ResultadoRUP {
  const atividade = atividades.find((a) => a.id === e.atividadeId);
  const rupRef = atividade?.rup ?? 0;

  const hhTotal = e.trabalhadores * e.horasPorDia * e.dias;
  const rupReal = e.quantidade > 0 ? hhTotal / e.quantidade : 0;
  const desvio = rupRef > 0 ? ((rupReal - rupRef) / rupRef) * 100 : 0;
  const severidade = classificarSeveridade(desvio);

  const custoTotal = e.custoHora != null ? hhTotal * e.custoHora : null;
  const custoUnitario =
    custoTotal != null && e.quantidade > 0 ? custoTotal / e.quantidade : null;
  const perdaHH = Math.max(0, hhTotal - rupRef * e.quantidade);
  const perdaEstimativa = e.custoHora != null ? perdaHH * e.custoHora : null;

  return { hhTotal, rupReal, rupRef, desvio, severidade, custoTotal, custoUnitario, perdaHH, perdaEstimativa };
}

export function classificarSeveridade(desvio: number): Severidade {
  if (desvio < -10) return "VERIFICAR";
  if (desvio <= 10)  return "NORMAL";
  if (desvio <= 20)  return "ATENÇÃO";
  if (desvio <= 30)  return "ALERTA";
  return "CRÍTICO";
}

export function corSeveridade(s: Severidade) {
  const m: Record<Severidade, { badge: string; ring: string; text: string }> = {
    NORMAL:    { badge: "bg-emerald-100 text-emerald-800 border border-emerald-200", ring: "ring-emerald-200", text: "text-emerald-600" },
    ATENÇÃO:   { badge: "bg-yellow-100  text-yellow-800  border border-yellow-200",  ring: "ring-yellow-200",  text: "text-yellow-600"  },
    VERIFICAR: { badge: "bg-blue-100    text-blue-800    border border-blue-200",    ring: "ring-blue-200",    text: "text-blue-600"    },
    ALERTA:    { badge: "bg-orange-100  text-orange-800  border border-orange-200",  ring: "ring-orange-200",  text: "text-orange-600"  },
    CRÍTICO:   { badge: "bg-red-100     text-red-800     border border-red-200",     ring: "ring-red-200",     text: "text-red-600"     },
  };
  return m[s];
}

export function fmt(v: number, casas = 2) {
  return v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

export function moeda(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
