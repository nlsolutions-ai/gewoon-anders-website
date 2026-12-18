/**
 * /api/subscribe
 *
 * Vercel Edge Function. Ontvangt { email, tag, firstName?, answers? } van de
 * opt-in formulieren en verstuurt via Resend:
 *   1. de bezoeker: de gevraagde download, of bij een scan de volledige uitslag;
 *   2. hallo@: een kopie van diezelfde mail, met bovenin een kader met naam,
 *      e-mail, datum en scan. Reply-to staat op de aanmelder.
 *
 * Omgevingsvariabelen (Vercel project settings):
 *   RESEND_API_KEY     verplicht. Sleutel met "Sending access", beperkt tot gewoonanders.nu
 *   MAIL_FROM          optioneel. Standaard "Jurgen van Gewoon Anders <hallo@gewoonanders.nu>"
 *   MAIL_REPLY_TO      optioneel. Standaard hallo@gewoonanders.nu
 *   LEAD_NOTIFY_TO     optioneel. Waar de kopieën heen gaan, standaard hallo@gewoonanders.nu
 */
import {
  ANSWER_COUNT,
  TAGS,
  buildAdminCopy,
  buildVisitorEmail,
  parseAnswers,
  type Tag,
} from "./_emails";

export const config = { runtime: "edge" };

const RESEND_ENDPOINT = "https://api.resend.com/emails";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

/** Naam opschonen: geen stuurtekens, geen regeleindes, maximaal 80 tekens. */
function cleanName(raw: unknown): string {
  return String(raw ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function amsterdamNow(): string {
  try {
    return new Date().toLocaleString("nl-NL", {
      timeZone: "Europe/Amsterdam",
      dateStyle: "long",
      timeStyle: "short",
    });
  } catch {
    return new Date().toISOString();
  }
}

type SendResult = { ok: true } | { ok: false; status: number; detail: string };

async function sendMail(
  apiKey: string,
  body: Record<string, unknown>,
  idempotencyKey: string,
): Promise<SendResult> {
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(body),
    });
    // 409 = deze sleutel is vandaag al verwerkt (dubbelklik of opnieuw versturen):
    // de mail is dan al onderweg, dus dat telt als gelukt.
    if (res.ok || res.status === 409) return { ok: true };
    return { ok: false, status: res.status, detail: (await res.text()).slice(0, 300) };
  } catch (err) {
    return { ok: false, status: 0, detail: String(err).slice(0, 300) };
  }
}

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  let payload: { email?: unknown; tag?: unknown; firstName?: unknown; answers?: unknown };
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Ongeldige aanvraag." }, 400);
  }

  const email = String(payload.email ?? "").trim().toLowerCase();
  const tagRaw = String(payload.tag ?? "").trim();
  const firstName = cleanName(payload.firstName);

  if (!email || !isValidEmail(email)) {
    return json({ error: "Geen geldig e-mailadres." }, 400);
  }
  if (!(TAGS as readonly string[]).includes(tagRaw)) {
    return json({ error: "Onbekend onderwerp." }, 400);
  }
  const tag = tagRaw as Tag;

  // Bij een scan: alleen een complete, geldige reeks antwoorden gebruiken. Klopt
  // die niet, dan gaat er een mail zonder uitslag uit in plaats van een fout.
  const expected = ANSWER_COUNT[tag];
  const answers = expected ? parseAnswers(payload.answers, expected) : null;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[subscribe] RESEND_API_KEY ontbreekt");
    return json(
      {
        error: "Versturen staat nog niet aan. Mail even naar hallo@gewoonanders.nu, dan stuur ik het je zelf.",
        configured: false,
      },
      503,
    );
  }

  const from = process.env.MAIL_FROM || "Jurgen van Gewoon Anders <hallo@gewoonanders.nu>";
  const replyTo = process.env.MAIL_REPLY_TO || "hallo@gewoonanders.nu";
  const leadTo = process.env.LEAD_NOTIFY_TO || "hallo@gewoonanders.nu";

  // Eén mail per adres, onderwerp en uitslag per dag: een dubbelklik of opnieuw
  // versturen levert geen tweede mail op.
  const day = new Date().toISOString().slice(0, 10);
  const fingerprint = await sha256Hex(
    `${tag}|${email}|${answers ? answers.join("") : ""}|${day}`,
  );

  const visitor = buildVisitorEmail(tag, firstName, answers);
  const sent = await sendMail(
    apiKey,
    {
      from,
      to: [email],
      reply_to: replyTo,
      subject: visitor.subject,
      html: visitor.html,
      text: visitor.text,
      tags: [{ name: "type", value: tag }],
    },
    `visitor-${fingerprint}`,
  );
  if (!sent.ok) {
    // Geen e-mailadres in de log; wel waarom Resend weigerde.
    console.error(`[subscribe] mail naar bezoeker mislukt (${tag}): ${sent.status} ${sent.detail}`);
    return json(
      {
        error: "Het versturen lukte even niet. Probeer het zo nog eens, of mail naar hallo@gewoonanders.nu.",
      },
      502,
    );
  }

  const lead = buildAdminCopy({ tag, email, firstName, answers, when: amsterdamNow() });
  const notified = await sendMail(
    apiKey,
    {
      from,
      to: [leadTo],
      reply_to: email,
      subject: lead.subject,
      html: lead.html,
      text: lead.text,
      tags: [{ name: "type", value: "lead" }],
    },
    `lead-${fingerprint}`,
  );
  if (!notified.ok) {
    // De bezoeker heeft zijn mail; een gemiste kopie mag de aanmelding niet laten mislukken.
    console.error(`[subscribe] kopie voor hallo@ mislukt (${tag}): ${notified.status} ${notified.detail}`);
  }

  return json({ ok: true });
}
