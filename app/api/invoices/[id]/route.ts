import { NextResponse } from "next/server";
import { getInvoicePayload } from "@/lib/utils/invoice-server-storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const payload = getInvoicePayload(id);

  if (!payload) {
    return NextResponse.json(
      { error: "Invoice not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ payload });
}
