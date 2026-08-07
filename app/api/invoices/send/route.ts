import { NextResponse } from "next/server";
import { buildInvoicePdfBuffer } from "@/lib/utils/invoice-pdf";
import { saveInvoicePayload } from "@/lib/utils/invoice-server-storage";
import type { InvoiceDeliveryPayload } from "@/types/invoice";

const RESEND_API_URL = "https://api.resend.com/emails";

export async function POST(request: Request) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const configuredFromEmail = process.env.INVOICE_FROM_EMAIL;
  const fromEmail = configuredFromEmail || "onboarding@resend.dev";

  if (!resendApiKey) {
    return NextResponse.json(
      {
        error: "Email sending is not configured. Add RESEND_API_KEY to your environment."
      },
      { status: 500 }
    );
  }

  const payload = (await request.json()) as InvoiceDeliveryPayload;

  if (!payload?.to?.email || !payload?.invoice?.number) {
    return NextResponse.json({ error: "Missing invoice email payload." }, { status: 400 });
  }

  const invoiceId = payload.invoice.id;

  // Generate payment link using the app's origin
  const origin = process.env.NEXT_PUBLIC_APP_URL || request.headers.get("origin") || "http://localhost:3000";
  const paymentLink = `${origin}/pay/${invoiceId}`;

  // Save the payload with the generated payment link
  saveInvoicePayload(invoiceId, { ...payload, paymentLink });

  const pdfBuffer = buildInvoicePdfBuffer(payload);

  let emailResponse;
  try {
    emailResponse = await fetch(RESEND_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [payload.to.email],
      reply_to: payload.from.email || payload.to.email,
      subject: `Invoice ${payload.invoice.number} from ${payload.from.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #163026; padding: 24px; text-align: center;">
            <h1 style="color: #f7f7f2; margin: 0; font-size: 22px; font-weight: 600;">Invoice ${payload.invoice.number}</h1>
          </div>
          <div style="padding: 32px 24px; background-color: #f7f7f2;">
            <p>Hello ${payload.to.name || "Client"},</p>
            <p>You have received an invoice from <strong>${payload.from.name}</strong>. Please review the details below and make payment by the due date.</p>
            <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
              <tr>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; color: #607168; font-size: 13px;">Amount due</td>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; text-align: right; font-weight: 600; font-size: 18px; color: #163026;">${payload.invoice.total.toFixed(2)} USDC</td>
              </tr>
              ${payload.conversionQuote ? `<tr>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; color: #607168; font-size: 13px;">Reference amount</td>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; text-align: right; font-size: 14px; color: #163026;">${payload.conversionQuote.fiatAmount.toFixed(2)} ${payload.conversionQuote.currency} @ 1 USDC = ${payload.conversionQuote.rate.toFixed(4)} ${payload.conversionQuote.currency}</td>
              </tr>` : ""}
              <tr>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; color: #607168; font-size: 13px;">Due date</td>
                <td style="padding: 8px 12px; border-bottom: 1px solid #d8dfd6; text-align: right; font-size: 14px; color: #163026;">${payload.invoice.dueDate}</td>
              </tr>
              <tr>
                <td style="padding: 8px 12px; color: #607168; font-size: 13px;">Recipient</td>
                <td style="padding: 8px 12px; text-align: right; font-size: 14px; color: #163026;">${payload.from.name}</td>
              </tr>
            </table>
            ${payload.description ? `<p style="color: #607168; font-size: 13px; border-left: 3px solid #8fac88; padding-left: 12px;">${payload.description}</p>` : ""}
            <div style="text-align: center; margin: 28px 0;">
              <a href="${paymentLink}" style="display: inline-block; background-color: #163026; color: #f7f7f2; text-decoration: none; padding: 14px 36px; font-size: 15px; font-weight: 600; border-radius: 0; letter-spacing: 0.02em;">Pay Now with USDC</a>
            </div>
            <p style="color: #607168; font-size: 12px; text-align: center;">Or copy this link to pay in your browser:<br/><a href="${paymentLink}" style="color: #35674e;">${paymentLink}</a></p>
          </div>
          <div style="padding: 16px 24px; text-align: center; background-color: #e9eee5; font-size: 11px; color: #607168;">
            <p style="margin: 0;">Powered by PayIndex — Private stablecoin billing on Arc</p>
          </div>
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
  } catch (err) {
    console.error("Resend API fetch error", err);
    return NextResponse.json(
      { error: "Failed to send email due to network error." },
      { status: 502 }
    );
  }

  if (!emailResponse.ok) {
    const errorText = await emailResponse.text();
    let errorMessage = "The email provider rejected the request.";

    try {
      const parsedError = JSON.parse(errorText) as { message?: string; error?: string };
      errorMessage = parsedError.message || parsedError.error || errorMessage;
    } catch {
      errorMessage = errorText || errorMessage;
    }

    console.error("Resend email error", { status: emailResponse.status, errorMessage, fromEmail });

    return NextResponse.json(
      { error: `Unable to send invoice email. ${errorMessage}` },
      { status: 502 }
    );
  }

  return NextResponse.json({ success: true, status: "sent", paymentLink });
}
