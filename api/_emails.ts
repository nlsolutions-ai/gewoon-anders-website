/**
 * E-mails voor /api/subscribe, verstuurd via Resend.
 *
 * Bestanden met een _ in /api publiceert Vercel niet als losse functie; dit is
 * alleen een hulpmodule.
 *
 * Alle tekst wordt hier op de server opgebouwd. Van de bezoeker gebruiken we
 * alleen naam, e-mail, het onderwerp en bij de scans de antwoorden als getallen
 * 1-4. Zo kan niemand via het formulier eigen tekst in een mail zetten. De
 * uitslagteksten komen uit dezelfde databestanden als de pagina's, dus scherm
 * en mail zeggen altijd hetzelfde.
 */
import {
  energyTopLine,
  gebieden,
  interpret,
  scoresByGebied,
  statements,
} from "../src/lib/energiescan-data";
import {
  interpretTotal,
  maskingAnswerOptions,
  situaties,
  topSituaties,
  totalInterpretations,
} from "../src/lib/masking-check-data";

export const SITE_URL = "https://www.gewoonanders.nu";

export const TAGS = [
  "energiescan",
  "masking-check",
  "prijzen-spiekbriefje",
  "mijn-week-mijn-brein",
] as const;
export type Tag = (typeof TAGS)[number];

export const TAG_LABEL: Record<Tag, string> = {
  energiescan: "Ondernemers-energiescan",
  "masking-check": "Masking-check",
  "prijzen-spiekbriefje": "Prijzen-spiekbriefje",
  "mijn-week-mijn-brein": "Mijn week, mijn brein",
};

/** Hoeveel antwoorden elke scan verwacht. Downloads hebben er geen. */
export const ANSWER_COUNT: Partial<Record<Tag, number>> = {
  energiescan: statements.length,
  "masking-check": situaties.length,
};

/** Alleen een complete reeks gehele getallen 1-4 telt; anders null. */
export function parseAnswers(raw: unknown, length: number): number[] | null {
  if (!Array.isArray(raw) || raw.length !== length) return null;
  const out: number[] = [];
  for (const v of raw) {
    if (typeof v !== "number" || !Number.isInteger(v) || v < 1 || v > 4) return null;
    out.push(v);
  }
  return out;
}

export type Mail = { subject: string; html: string; text: string };

/* ---------- Opmaak ---------- */

const C = {
  page: "#FAF8F4",
  card: "#FFFFFF",
  heading: "#1F3A52",
  body: "#2E2B26",
  muted: "#6E6A63",
  line: "#E8E2D8",
  green: "#246724",
};
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Block = { html: string; text: string };

const para = (t: string): Block => ({
  html: `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.body};">${esc(t)}</p>`,
  text: t,
});

const heading = (t: string): Block => ({
  html: `<h2 style="margin:8px 0 12px;font-family:${SERIF};font-size:24px;line-height:1.25;font-weight:normal;color:${C.heading};">${esc(t)}</h2>`,
  text: t,
});

const subheading = (t: string): Block => ({
  html: `<h3 style="margin:0 0 8px;font-family:${SERIF};font-size:19px;line-height:1.3;font-weight:normal;color:${C.heading};">${esc(t)}</h3>`,
  text: t,
});

const kicker = (t: string): Block => ({
  html: `<p style="margin:0 0 6px;font-family:${SANS};font-size:12px;letter-spacing:0.08em;text-transform:uppercase;font-weight:600;color:${C.green};">${esc(t)}</p>`,
  text: `[ ${t} ]`,
});

const button = (label: string, href: string): Block => ({
  html: `<p style="margin:8px 0 24px;"><a href="${esc(href)}" style="display:inline-block;background:${C.green};color:#FFFFFF;text-decoration:none;font-family:${SANS};font-size:15px;font-weight:600;padding:13px 24px;border-radius:999px;">${esc(label)}</a></p>`,
  text: `${label}: ${href}`,
});

const link = (label: string, href: string): Block => ({
  html: `<p style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.65;"><a href="${esc(href)}" style="color:${C.green};font-weight:600;">${esc(label)}</a></p>`,
  text: `${label}: ${href}`,
});

const divider: Block = {
  html: `<hr style="border:0;border-top:1px solid ${C.line};margin:24px 0;" />`,
  text: "—",
};

const replyLine = para(
  "Loop je ergens tegenaan, of wil je iets kwijt? Antwoord gewoon op deze mail, dan komt hij bij mij terecht.",
);

const signOff: Block = {
  html: `<p style="margin:24px 0 0;font-family:${SANS};font-size:16px;line-height:1.5;color:${C.body};">Jurgen<br /><span style="color:${C.muted};">Gewoon Anders</span></p>`,
  text: "Jurgen\nGewoon Anders",
};

function greeting(firstName: string): Block {
  return para(firstName ? `Hoi ${firstName},` : "Hoi,");
}

function layout(subject: string, preheader: string, blocks: Block[], footer: string): Mail {
  const body = blocks.map((b) => b.html).join("\n");
  const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light" />
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
<tr><td style="padding:0 8px 20px;">
<img src="${SITE_URL}/logo.png" width="160" height="40" alt="Gewoon Anders" style="display:block;border:0;width:160px;height:40px;" />
</td></tr>
<tr><td style="background:${C.card};border-radius:16px;padding:32px 32px 28px;">
${body}
</td></tr>
<tr><td style="padding:20px 8px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">
${esc(footer)}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  const text = [...blocks.map((b) => b.text), "", footer].join("\n\n");
  return { subject, html, text };
}

/* ---------- Mails voor de bezoeker ---------- */

function downloadMail(
  firstName: string,
  subject: string,
  preheader: string,
  intro: string,
  buttonLabel: string,
  pdfPath: string,
  advice: string,
  what: string,
): Mail {
  return layout(
    subject,
    preheader,
    [
      greeting(firstName),
      para(intro),
      button(buttonLabel, `${SITE_URL}${pdfPath}`),
      para(advice),
      replyLine,
      signOff,
    ],
    `Je krijgt deze mail omdat je ${what} opvroeg op gewoonanders.nu.`,
  );
}

function energiescanMail(firstName: string, answers: number[] | null): Mail {
  const subject = "Je uitslag van de Ondernemers-energiescan";
  const footer = "Je krijgt deze mail omdat je je uitslag van de energiescan opvroeg op gewoonanders.nu.";
  if (!answers) {
    return layout(
      subject,
      "Je uitslag staat op de site.",
      [
        greeting(firstName),
        para("Dank je voor het invullen van de Ondernemers-energiescan. Je uitslag staat op de site, op het apparaat waarop je de scan deed."),
        link("Naar de energiescan", `${SITE_URL}/energiescan`),
        replyLine,
        signOff,
      ],
      footer,
    );
  }
  const scores = scoresByGebied(answers);
  const leaks = gebieden.filter((g) => interpret(g, scores[g.id]) === "high").length;
  const topLine = energyTopLine(leaks);
  const perGebied: Block[] = gebieden.flatMap((g, i) => {
    const score = scores[g.id];
    const res = g.results[interpret(g, score)];
    return [
      ...(i > 0 ? [divider] : []),
      kicker(`${g.title} · ${score} van ${g.count * 4}`),
      subheading(res.title),
      para(res.text),
    ];
  });
  return layout(
    subject,
    topLine,
    [
      greeting(firstName),
      para("Hier is je uitslag van de energiescan, zodat je er later rustig op terug kunt komen."),
      heading("Hier zit je energie nu."),
      para(topLine),
      divider,
      ...perGebied,
      divider,
      para("Wil je er samen naar kijken? Een kennismaking duurt een half uur, op het kanaal dat jij kiest. Geen verkoopgesprek, geen verplichting."),
      link("Plan een kennismaking", `${SITE_URL}/contact`),
      replyLine,
      signOff,
    ],
    footer,
  );
}

function maskingMail(firstName: string, answers: number[] | null): Mail {
  const subject = "Je uitslag van de Masking-check";
  const footer = "Je krijgt deze mail omdat je je uitslag van de Masking-check opvroeg op gewoonanders.nu.";
  if (!answers) {
    return layout(
      subject,
      "Je uitslag staat op de site.",
      [
        greeting(firstName),
        para("Dank je voor het invullen van de Masking-check. Je uitslag staat op de site, op het apparaat waarop je de check deed."),
        link("Naar de Masking-check", `${SITE_URL}/masking-check`),
        replyLine,
        signOff,
      ],
      footer,
    );
  }
  const total = answers.reduce((a, b) => a + b, 0);
  const max = situaties.length * 4;
  const result = totalInterpretations[interpretTotal(total)];
  const top = topSituaties(answers, 3);
  const labelFor = (v: number) =>
    maskingAnswerOptions.find((o) => o.value === v)?.label ?? String(v);
  const topBlocks: Block[] = top.length
    ? [
        divider,
        subheading("Waar het je het meest kost"),
        ...top.flatMap(({ situatie, score }) => [
          kicker(`${situatie.context} · ${labelFor(score)}`),
          para(situatie.text),
        ]),
      ]
    : [];
  return layout(
    subject,
    result.title,
    [
      greeting(firstName),
      para("Hier is je uitslag van de Masking-check, zodat je er later rustig op terug kunt komen."),
      heading(`${result.title}.`),
      kicker(`Je totaalscore · ${total} van ${max}`),
      para(result.text),
      ...topBlocks,
      divider,
      para("Wil je er samen naar kijken? Een kennismaking duurt een half uur, op het kanaal dat jij kiest. Geen verkoopgesprek, geen verplichting."),
      link("Plan een kennismaking", `${SITE_URL}/contact`),
      replyLine,
      signOff,
    ],
    footer,
  );
}

export function buildVisitorEmail(tag: Tag, firstName: string, answers: number[] | null): Mail {
  switch (tag) {
    case "prijzen-spiekbriefje":
      return downloadMail(
        firstName,
        "Je Prijzen-spiekbriefje",
        "Vijf zinnen voor je volgende prijsgesprek.",
        "Hier is het Prijzen-spiekbriefje dat je opvroeg: vijf zinnen om je prijs te noemen, te verdedigen en nee te zeggen, zonder dat je het op het moment zelf hoeft te bedenken.",
        "Download het spiekbriefje",
        "/prijzen-spiekbriefje.pdf",
        "Pas de zinnen aan tot ze klinken zoals jij praat en zeg ze een keer hardop. Leg het briefje daarna ergens neer waar je het tijdens een gesprek kunt zien.",
        "het Prijzen-spiekbriefje",
      );
    case "mijn-week-mijn-brein":
      return downloadMail(
        firstName,
        "Je werkblad Mijn week, mijn brein",
        "Een week bijhouden, daarna zie je je patroon.",
        "Hier is het werkblad Mijn week, mijn brein dat je opvroeg: een vel waarop je een week lang bijhoudt wat je werk je kost en wat het je geeft.",
        "Download het werkblad",
        "/mijn-week-mijn-brein.pdf",
        "Drie keer per dag twee minuten is genoeg: hoe vol je hoofd is, hoe scherp je focus is en of je taak iets opleverde of vooral kostte. Vul het in op het moment zelf, niet achteraf. Aan het eind van de week zie je je eigen patroon.",
        "het werkblad Mijn week, mijn brein",
      );
    case "energiescan":
      return energiescanMail(firstName, answers);
    case "masking-check":
      return maskingMail(firstName, answers);
  }
}

/* ---------- Meldingsmail voor hallo@ ---------- */

export function buildLeadEmail(opts: {
  tag: Tag;
  email: string;
  firstName: string;
  answers: number[] | null;
  when: string;
}): Mail {
  const { tag, email, firstName, answers, when } = opts;
  const label = TAG_LABEL[tag];
  const lines: string[] = [
    `Nieuwe aanmelding via ${label}.`,
    "",
    `Naam: ${firstName || "(niet ingevuld)"}`,
    `E-mail: ${email}`,
    `Tijd: ${when}`,
  ];

  if (tag === "energiescan" && answers) {
    const scores = scoresByGebied(answers);
    const leaks = gebieden.filter((g) => interpret(g, scores[g.id]) === "high").length;
    const levelNl = { low: "laag", mid: "midden", high: "hoog" } as const;
    lines.push("", `Uitslag: ${energyTopLine(leaks)}`);
    for (const g of gebieden) {
      const s = scores[g.id];
      lines.push(`- ${g.title}: ${s} van ${g.count * 4} (${levelNl[interpret(g, s)]})`);
    }
  }
  if (tag === "masking-check" && answers) {
    const total = answers.reduce((a, b) => a + b, 0);
    const result = totalInterpretations[interpretTotal(total)];
    lines.push("", `Uitslag: ${total} van ${situaties.length * 4}, ${result.title.toLowerCase()}.`);
    const top = topSituaties(answers, 3);
    if (top.length) {
      lines.push("Zwaarste plekken:");
      for (const { situatie } of top) lines.push(`- ${situatie.context}: ${situatie.text}`);
    }
  }
  lines.push("", `Antwoord op deze mail en hij gaat rechtstreeks naar ${email}.`);

  const text = lines.join("\n");
  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8" /></head><body style="margin:0;padding:24px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.body};"><pre style="margin:0;font-family:${SANS};white-space:pre-wrap;">${esc(text)}</pre></body></html>`;
  return { subject: `Nieuwe aanmelding: ${label} · ${email}`, html, text };
}
