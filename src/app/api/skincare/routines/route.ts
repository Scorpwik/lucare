import { NextResponse } from "next/server";
import { deleteSkincareRoutine, upsertRoutine } from "@/lib/data/skincare";
import type { RoutineInput } from "@/lib/data/form-types";

export async function POST(request: Request) {
  const body = (await request.json()) as RoutineInput & { id?: string | null };
  try {
    const { id, ...input } = body;
    const row = await upsertRoutine(id ?? null, input);
    return NextResponse.json(row);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Falta id" }, { status: 400 });
  }
  try {
    await deleteSkincareRoutine(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}