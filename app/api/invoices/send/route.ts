import { NextResponse } from "next/server";
import { buildInvoicePdfBuffer } from "@/lib/utils/invoice-pdf";
import type { InvoiceDeliveryPayload } from "@/types/invoice";

const RESEND_API_URL = "https://api.resend.com/emails";

export async function POST(request: Request) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.INVOICE_FROM_EMAIL;

  if (!resendApiKey || !fromEmail) {
    return NextResponse.json(
      {
        error: "Email sending is not configured. Add RESEND_API_KEY and INVOICE_FROM_EMAIL to your environment."
      },
      { status: 500 }
    );
  }

  const payload = (await request.json()) as InvoiceDeliveryPayload;

  if (!payload?.to?.email || !payload?.invoice?.number) {
    return NextResponse.json({ error: "Missing invoice email payload." }, { status: 400 });
  }

  const pdfBuffer = buildInvoicePdfBuffer(payload);

  const emailResponse = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [payload.to.email],
      subject: `Invoice ${payload.invoice.number} from ${payload.from.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h2>Invoice ${payload.invoice.number}</h2>
          <p>Hello ${payload.to.name || "Client"},</p>
          <p>Your invoice has been created and attached as a PDF.</p>
          <p><strong>Settlement amount:</strong> ${payload.invoice.total.toFixed(2)} ${payload.invoice.currency}<br/>
          ${payload.conversionQuote ? `<strong>Reference amount:</strong> ${payload.conversionQuote.fiatAmount.toFixed(2)} ${payload.conversionQuote.currency}<br/>
          <strong>Indicative rate:</strong> 1 USDC = ${payload.conversionQuote.rate.toFixed(4)} ${payload.conversionQuote.currency}<br/>` : ""}
          <strong>Due date:</strong> ${payload.invoice.dueDate}<br/>
          <strong>Sender Arc USDC address:</strong> ${payload.paymentDetails.arcUsdcAddress || "Not provided"}</p>
          <p>${payload.description || ""}</p>
          <p>Thank you.</p>
        </div>
      `,
      attachments: [
        {
          filename: `${payload.invoice.number}.pdf`,
          content: pdfBuffer.toString("base64")
        }
      ]
    })
  });

  if (!emailResponse.ok) {
    const errorText = await emailResponse.text();

    return NextResponse.json(
      { error: `Unable to send invoice email. ${errorText}` },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, status: "sent" });
}