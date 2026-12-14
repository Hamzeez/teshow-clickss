export interface WhatsAppEnquiryInput {
  name?: string;
  service?: string;
  preferredDate?: string;
  location?: string;
  details?: string;
  customTemplate?: string;
}

/**
 * Strips spaces, dashes, parentheses, and leading '+' for wa.me URL compatibility.
 */
export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

export function buildWhatsAppMessage(input: WhatsAppEnquiryInput): string {
  if (input.customTemplate && input.customTemplate.trim().length > 0 && !input.name && !input.preferredDate && !input.location && !input.details) {
    return input.customTemplate.trim();
  }

  const lines: string[] = [
    "Hello Teshow-Clickss,",
    "",
    "I would like to make a photography booking.",
    "",
  ];

  if (input.name?.trim()) lines.push(`Name: ${input.name.trim()}`);
  if (input.service?.trim()) lines.push(`Service: ${input.service.trim()}`);
  if (input.preferredDate?.trim()) lines.push(`Preferred Date: ${input.preferredDate.trim()}`);
  if (input.location?.trim()) lines.push(`Location: ${input.location.trim()}`);

  if (input.details?.trim()) {
    lines.push("");
    lines.push(`Additional Details: ${input.details.trim()}`);
  }

  lines.push("");
  lines.push("Please let me know your availability and booking requirements.");
  lines.push("");
  lines.push("Thank you.");

  return lines.join("\n");
}

export function buildWhatsAppUrl(
  rawNumber: string,
  input: WhatsAppEnquiryInput
): string | null {
  const digits = sanitizeWhatsAppNumber(rawNumber);
  if (!digits || digits.length < 7) return null;
  const message = buildWhatsAppMessage(input);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
