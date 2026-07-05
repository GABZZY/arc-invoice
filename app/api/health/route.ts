import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    status: "ok",
    service: "arc-invoice-pro",
    timestamp: new Date().toISOString()
  });
}
