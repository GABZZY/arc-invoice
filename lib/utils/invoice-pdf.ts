import type { InvoiceDeliveryPayload } from "@/types/invoice";

function escapePdfText(value: string) {
  return value.split("\\").join("\\\\").split("(").join("\\(").split(")").join("\\)");
}

function buildPdfTextStream(lines: string[]) {
  const top = 780;
  const lineHeight = 18;

  return [
    "BT",
    "/F1 12 Tf",
    ...lines.map((line, index) => `1 0 0 1 48 ${top - index * lineHeight} Tm (${escapePdfText(line)}) Tj`),
    "ET"
  ].join("\n");
}

export function buildInvoicePdfBuffer(payload: InvoiceDeliveryPayload) {
  const { invoice, from, to, description, paymentDetails, conversionQuote } = payload;

  const lines = [
    "ARC INVOICE",
    "",
    `Invoice Number: ${invoice.number}`,
    `Status: ${invoice.status}`,
    `Issue Currency: ${invoice.currency}`,
    `Amount Due: ${invoice.total.toFixed(2)} ${invoice.currency}`,
    ...(conversionQuote
      ? [
          `Reference Amount: ${conversionQuote.fiatAmount.toFixed(2)} ${conversionQuote.currency}`,
          `Indicative Rate: 1 USDC = ${conversionQuote.rate.toFixed(4)} ${conversionQuote.currency}`
        ]
      : []),
    `Due Date: ${invoice.dueDate}`,
    "",
    "SENDER DETAILS",
    `Business Name: ${from.name}`,
    `Business Email: ${from.email}`,
    `Business Address: ${from.address}`,
    `Business Phone: ${from.phone}`,
    `Tax Number: ${paymentDetails.taxNumber || "N/A"}`,
    "",
    "CLIENT DETAILS",
    `Client Name: ${to.name}`,
    `Client Email: ${to.email}`,
    `Client Address: ${to.address}`,
    `Client Phone: ${to.phone}`,
    "",
    "PAYMENT DETAILS",
    `Sender Arc USDC Address: ${paymentDetails.arcUsdcAddress || "Not provided"}`,
    `Payout Note: ${paymentDetails.payoutNote || "N/A"}`,
    "",
    "DESCRIPTION",
    description || "No additional description provided."
  ];

  const stream = buildPdfTextStream(lines);

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj",
    `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj"
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${object}\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  for (let index = 1; index <= objects.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}