import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lead = await prisma.lead.findUnique({ where: { id } });
    if (!lead) return NextResponse.json({ error: "Lead não encontrado" }, { status: 404 });
    if (lead.pago) return NextResponse.json({ ok: true, already: true });

    await prisma.lead.update({
      where: { id },
      data: { pago: true, valor: Number(process.env.NEXT_PUBLIC_PRECO ?? 29.9) },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[checkout]", err);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
