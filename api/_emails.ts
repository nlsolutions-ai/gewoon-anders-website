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
  answerOptions,
  energyTopLine,
  gebieden,
  interpret,
  scoresByGebied,
  statements,
  type Gebied,
  type Interpretation,
} from "../src/lib/energiescan-data";
import {
  interpretTotal,
  maskingAnswerOptions,
  situaties,
  topSituaties,
  totalInterpretations,
} from "../src/lib/masking-check-data";
import {
  energieZorgNoot,
  energiescanVerdieping,
  maskingKader,
  maskingVerdieping,
  type Verdieping,
} from "../src/lib/scan-verdieping";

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

/** Gegevens voor het kader bovenin de kopie voor hallo@. */
export type AdminInfo = {
  firstName: string;
  email: string;
  when: string;
  scan: string;
  /** Eén regel met de kern van de uitslag, of leeg bij downloads */
  kern?: string;
};

/* ====================================================================== */
/* Opmaak                                                                 */
/* ====================================================================== */

const C = {
  page: "#FBF7F2",
  card: "#FFFFFF",
  ink: "#1E3548",
  body: "#2B3440",
  muted: "#5B6672",
  line: "#E7E1D8",
  track: "#EFEAE2",
  green: "#246724",
  greenTint: "#E8F1E8",
  mint: "#D8E9E8",
  sand: "#F0EBE3",
  heroText: "#DCE3EA",
  heroEyebrow: "#A9CFA9",
};
const SERIF = "Fraunces, Georgia, 'Times New Roman', serif";
const SANS =
  "'Source Sans 3', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Niveaus, gelijk aan de labels en kleuren op de scanpagina's. */
const LEVEL = {
  low: { label: "rust", fill: "#B9C0C6", dot: "#B9C0C6", pillBg: "#F1EEE9", pillText: "#5B6672" },
  mid: { label: "iets te winnen", fill: "#F2B450", dot: "#F2B450", pillBg: "#FCF1DE", pillText: "#9A4A0A" },
  high: { label: "energielek", fill: "#246724", dot: "#7BC67B", pillBg: "#E8F1E8", pillText: "#246724" },
} as const;

export function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Een stuk mail: html plus de platte-tekstversie. */
type Block = { html: string; text: string };
const join = (blocks: Block[], sep = "\n\n"): Block => ({
  html: blocks.map((b) => b.html).join(""),
  text: blocks.map((b) => b.text).filter(Boolean).join(sep),
});

const P = `margin:0 0 14px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.body};`;

const para = (t: string, extra = ""): Block => ({
  html: `<p style="${P}${extra}">${esc(t)}</p>`,
  text: t,
});

const label = (t: string, color: string = C.green): Block => ({
  html: `<p style="margin:22px 0 10px;font-family:${SANS};font-size:12px;line-height:1.4;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:${color};">${esc(t)}</p>`,
  text: `${t.toUpperCase()}`,
});

const h2 = (t: string): Block => ({
  html: `<h2 style="margin:0 0 10px;font-family:${SERIF};font-size:26px;line-height:1.2;font-weight:500;color:${C.ink};">${esc(t)}</h2>`,
  text: t,
});

const h3 = (t: string): Block => ({
  html: `<h3 style="margin:0 0 8px;font-family:${SERIF};font-size:20px;line-height:1.3;font-weight:500;color:${C.ink};">${esc(t)}</h3>`,
  text: t,
});

function pill(level: Interpretation, text?: string): string {
  const l = LEVEL[level];
  return `<span style="display:inline-block;padding:4px 11px;border-radius:999px;background:${l.pillBg};color:${l.pillText};font-family:${SANS};font-size:12px;font-weight:700;letter-spacing:0.02em;white-space:nowrap;">${esc(text ?? l.label)}</span>`;
}

function bar(pct: number, fill: string, height = 8): string {
  const w = Math.max(4, Math.min(100, Math.round(pct)));
  const rest = 100 - w;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td width="${w}%" style="height:${height}px;line-height:${height}px;font-size:0;background:${fill};border-radius:${height}px${rest ? ` 0 0 ${height}px` : ""};">&nbsp;</td>${rest ? `<td width="${rest}%" style="height:${height}px;line-height:${height}px;font-size:0;background:${C.track};border-radius:0 ${height}px ${height}px 0;">&nbsp;</td>` : ""}</tr></table>`;
}

const button = (t: string, href: string): Block => ({
  html: `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 4px;"><tr><td style="border-radius:999px;background:${C.green};"><a href="${esc(href)}" style="display:inline-block;padding:14px 26px;font-family:${SANS};font-size:16px;font-weight:600;color:#FFFFFF;text-decoration:none;border-radius:999px;">${esc(t)} &rarr;</a></td></tr></table>`,
  text: `${t}: ${href}`,
});

const arrowLink = (t: string, href: string): Block => ({
  html: `<p style="margin:0 0 8px;font-family:${SANS};font-size:15px;line-height:1.5;"><a href="${esc(href)}" style="color:${C.green};font-weight:600;text-decoration:none;">&rarr;&nbsp; ${esc(t)}</a></p>`,
  text: `- ${t}: ${href}`,
});

/** Citaten uit de eigen antwoorden. */
function quotes(items: { text: string; answer: string }[]): Block {
  const html = items
    .map(
      (q) =>
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 10px;"><tr><td style="border-left:3px solid ${C.mint};padding:2px 0 2px 14px;"><p style="margin:0;font-family:${SERIF};font-size:17px;line-height:1.5;font-style:italic;color:${C.ink};">&ldquo;${esc(q.text)}&rdquo;</p><p style="margin:3px 0 0;font-family:${SANS};font-size:13px;color:${C.muted};">Jouw antwoord: ${esc(q.answer.toLowerCase())}</p></td></tr></table>`,
    )
    .join("");
  const text = items.map((q) => `  "${q.text}" (${q.answer.toLowerCase()})`).join("\n");
  return { html, text };
}

/** Genummerde experimenten. */
function steps(items: { doe: string; waarom: string }[]): Block {
  const html = items
    .map(
      (s, i) =>
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr><td width="34" valign="top" style="padding-top:1px;"><div style="width:26px;height:26px;line-height:26px;border-radius:13px;background:${C.greenTint};color:${C.green};font-family:${SANS};font-size:13px;font-weight:700;text-align:center;">${i + 1}</div></td><td valign="top"><p style="margin:0;font-family:${SANS};font-size:16px;line-height:1.55;color:${C.body};font-weight:600;">${esc(s.doe)}</p><p style="margin:3px 0 0;font-family:${SANS};font-size:15px;line-height:1.55;color:${C.muted};">${esc(s.waarom)}</p></td></tr></table>`,
    )
    .join("");
  const text = items.map((s, i) => `  ${i + 1}. ${s.doe}\n     ${s.waarom}`).join("\n");
  return { html, text };
}

/* ---------- Secties (elk een eigen blok in de kolom) ---------- */

type Section = Block;

function card(inner: Block[], opts: { bg?: string; border?: string; accent?: string } = {}): Section {
  const b = join(inner);
  const border = opts.border ?? C.line;
  const accent = opts.accent ? `border-left:4px solid ${opts.accent};` : "";
  return {
    html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${opts.bg ?? C.card};border:1px solid ${border};${accent}border-radius:20px;"><tr><td class="pad" style="padding:30px 32px 18px;">${b.html}</td></tr></table>`,
    text: b.text,
  };
}

function hero(eyebrow: string, title: string, lead: string, chips: { level: Interpretation; text: string }[] = []): Section {
  const chipHtml = chips.length
    ? `<p style="margin:18px 0 0;font-size:0;line-height:0;">${chips
        .map(
          (c) =>
            `<span style="display:inline-block;margin:0 8px 8px 0;padding:6px 12px;border-radius:999px;background:#2C4559;font-family:${SANS};font-size:13px;line-height:1.3;color:#FFFFFF;"><span style="color:${LEVEL[c.level].dot};">&#9679;</span>&nbsp; ${esc(c.text)}</span>`,
        )
        .join("")}</p>`
    : "";
  return {
    html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.ink};border-radius:20px;"><tr><td class="pad" style="padding:34px 32px 30px;"><p style="margin:0 0 12px;font-family:${SANS};font-size:12px;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;color:${C.heroEyebrow};">${esc(eyebrow)}</p><h1 style="margin:0 0 12px;font-family:${SERIF};font-size:32px;line-height:1.15;font-weight:500;color:#FFFFFF;">${esc(title)}</h1><p style="margin:0;font-family:${SANS};font-size:17px;line-height:1.6;color:${C.heroText};">${esc(lead)}</p>${chipHtml}</td></tr></table>`,
    text: [eyebrow.toUpperCase(), "", title, "", lead, chips.length ? "\n" + chips.map((c) => `- ${c.text}`).join("\n") : ""].join("\n").trim(),
  };
}

function personal(firstName: string, heading: string, body: string, cta?: { label: string; href: string }): Section {
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="84" valign="top" style="padding-top:4px;"><img src="${SITE_URL}/mail/jurgen.jpg" width="68" height="68" alt="Jurgen" style="display:block;width:68px;height:68px;border-radius:34px;border:0;" /></td><td valign="top"><h3 style="margin:0 0 8px;font-family:${SERIF};font-size:20px;line-height:1.3;font-weight:500;color:${C.ink};">${esc(heading)}</h3><p style="${P}">${esc(body)}</p>${cta ? button(cta.label, cta.href).html : ""}</td></tr></table>`;
  return {
    html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.sand};border-radius:20px;"><tr><td class="pad" style="padding:28px 32px 22px;">${inner}</td></tr></table>`,
    text: [heading, "", body, cta ? `\n${cta.label}: ${cta.href}` : ""].join("\n").trim(),
  };
}

function signOff(firstName: string): Section {
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="pad" style="padding:6px 32px 0;"><p style="${P}">Loop je ergens tegenaan, of wil je iets kwijt over je uitslag? Antwoord gewoon op deze mail. Die lees ik zelf.</p><p style="margin:18px 0 0;font-family:${SERIF};font-size:22px;line-height:1.2;color:${C.ink};">Jurgen</p><p style="margin:2px 0 0;font-family:${SANS};font-size:14px;color:${C.muted};">Gewoon Anders &middot; business coaching voor neurodivergente ondernemers</p></td></tr></table>`;
  void firstName;
  return {
    html,
    text: "Loop je ergens tegenaan, of wil je iets kwijt over je uitslag? Antwoord gewoon op deze mail. Die lees ik zelf.\n\nJurgen\nGewoon Anders, business coaching voor neurodivergente ondernemers",
  };
}

function adminBox(a: AdminInfo): Section {
  const row = (k: string, v: string) =>
    `<tr><td width="92" valign="top" style="padding:3px 0;font-family:${SANS};font-size:14px;color:#6B5A1E;">${esc(k)}</td><td valign="top" style="padding:3px 0;font-family:${SANS};font-size:14px;color:#2B2410;font-weight:600;">${v}</td></tr>`;
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FFF8E1;border:2px dashed #E0B84C;border-radius:16px;"><tr><td style="padding:18px 22px;"><p style="margin:0 0 10px;font-family:${SANS};font-size:12px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:#8A6A12;">Alleen voor jou &middot; kopie van wat de bezoeker kreeg</p><table role="presentation" cellpadding="0" cellspacing="0" border="0">${row("Naam", esc(a.firstName || "(niet ingevuld)"))}${row("E-mail", `<a href="mailto:${esc(a.email)}" style="color:#2B2410;">${esc(a.email)}</a>`)}${row("Datum", esc(a.when))}${row("Scan", esc(a.scan))}${a.kern ? row("Kern", esc(a.kern)) : ""}</table><p style="margin:10px 0 0;font-family:${SANS};font-size:13px;color:#6B5A1E;">Antwoord je op deze mail, dan gaat je antwoord rechtstreeks naar ${esc(a.email)}.</p></td></tr></table>`;
  const text = [
    "=== ALLEEN VOOR JOU: kopie van wat de bezoeker kreeg ===",
    `Naam:   ${a.firstName || "(niet ingevuld)"}`,
    `E-mail: ${a.email}`,
    `Datum:  ${a.when}`,
    `Scan:   ${a.scan}`,
    a.kern ? `Kern:   ${a.kern}` : "",
    `Antwoord op deze mail en het gaat rechtstreeks naar ${a.email}.`,
    "=========================================================",
  ]
    .filter(Boolean)
    .join("\n");
  return { html, text };
}

/** Zet secties in de mailkolom. */
function layout(opts: {
  subject: string;
  preheader: string;
  dateLine: string;
  sections: Section[];
  footer: string;
  admin?: AdminInfo;
}): Mail {
  const all = opts.admin ? [adminBox(opts.admin), ...opts.sections] : opts.sections;
  const rows = all.map((s) => `<tr><td style="padding:0 0 16px;">${s.html}</td></tr>`).join("\n");
  const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="light only" />
<meta name="supported-color-schemes" content="light" />
<title>${esc(opts.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500&amp;family=Source+Sans+3:wght@400;600;700&amp;display=swap" rel="stylesheet" />
<style>
  body { margin:0; padding:0; -webkit-text-size-adjust:100%; }
  a { color:${C.green}; }
  @media (max-width: 620px) {
    .pad { padding-left:22px !important; padding-right:22px !important; }
    .outer { padding:20px 10px !important; }
    h1 { font-size:27px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${esc(opts.preheader)}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td class="outer" align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td style="padding:0 6px 22px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="middle"><a href="${SITE_URL}"><img src="${SITE_URL}/logo.png" width="160" height="40" alt="Gewoon Anders" style="display:block;border:0;width:160px;height:40px;" /></a></td>
<td valign="middle" align="right" style="font-family:${SANS};font-size:13px;color:${C.muted};">${esc(opts.dateLine)}</td>
</tr></table>
</td></tr>
${rows}
<tr><td style="padding:14px 8px 0;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">
${esc(opts.footer)}<br />
Gewoon Anders is onderdeel van NorthernLights Solutions &middot; <a href="${SITE_URL}" style="color:${C.muted};">gewoonanders.nu</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  const text = [
    opts.admin ? adminBox(opts.admin).text : "",
    ...opts.sections.map((s) => s.text),
    "---",
    opts.footer,
    `Gewoon Anders is onderdeel van NorthernLights Solutions. ${SITE_URL}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject: opts.subject, html, text };
}

function dateNl(d: Date = new Date()): string {
  try {
    return d.toLocaleDateString("nl-NL", { timeZone: "Europe/Amsterdam", day: "numeric", month: "long", year: "numeric" });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

/* ====================================================================== */
/* Verdieping-onderdelen (gedeeld door beide scans)                       */
/* ====================================================================== */

/**
 * start: het gebied waar je begint, met drie opties ("kies er hooguit één").
 * kort:  andere zware gebieden, met één optie voor later.
 * rust:  alleen wat je vasthoudt.
 * Het coachbrein: meer dan drie suggesties is geen hulp maar een nieuwe taak.
 */
function verdiepingBlocks(v: Verdieping | undefined, mode: "start" | "kort" | "rust"): Block[] {
  if (!v) return [];
  if (mode === "rust") return v.behoud ? [label("Om vast te houden", C.muted), para(v.behoud)] : [];
  const out: Block[] = [];
  if (v.waarom) out.push(label("Waarom dit gebeurt"), para(v.waarom));
  if (mode === "start" && v.experimenten.length) {
    out.push(
      label(v.experimenten.length > 1 ? `${v.experimenten.length === 2 ? "Twee" : "Drie"} kleine opties` : "Een kleine optie"),
      para("Kies er hooguit één. Laten liggen mag ook.", `color:${C.muted};font-size:15px;margin-top:-4px;`),
      steps(v.experimenten),
    );
    if (v.nietDoen) out.push(para(v.nietDoen, `font-size:15px;color:${C.muted};font-style:italic;`));
  }
  if (mode === "kort" && v.experimenten[0]) {
    out.push(label("Eén optie, voor later"), steps([v.experimenten[0]]));
  }
  const links: Block[] = v.lees.map((l) => arrowLink(l.titel, `${SITE_URL}${l.href}`));
  if (v.werkblad) links.push(arrowLink(`Werkblad: ${v.werkblad.titel}. ${v.werkblad.zin}`, `${SITE_URL}${v.werkblad.href}`));
  if (links.length) out.push(label("Verder lezen"), ...links, { html: `<div style="height:8px;line-height:8px;font-size:0;">&nbsp;</div>`, text: "" });
  return out;
}

const kennismaking = (firstName: string, intro: string): Section =>
  personal(
    firstName,
    "Wil je hier samen naar kijken?",
    `${intro} Een kennismaking duurt een half uur, op het kanaal dat jij kiest: videobellen, bellen zonder beeld, chatten of mailen. Geen verkoopgesprek, geen verplichting.`,
    { label: "Plan een kennismaking", href: `${SITE_URL}/contact` },
  );

/* ====================================================================== */
/* Ondernemers-energiescan                                                */
/* ====================================================================== */

const RANK: Record<Interpretation, number> = { high: 2, mid: 1, low: 0 };

type GebiedUitslag = {
  g: Gebied;
  score: number;
  max: number;
  level: Interpretation;
  /** 0-1, om gebieden met verschillend aantal stellingen te vergelijken */
  ratio: number;
  herkend: { text: string; answer: string; v: number }[];
};

export function energiescanUitslag(answers: number[]) {
  const scores = scoresByGebied(answers);
  const labelFor = (v: number) => answerOptions.find((o) => o.value === v)?.label ?? String(v);
  const rows: GebiedUitslag[] = gebieden.map((g) => {
    const score = scores[g.id];
    const herkend = statements
      .map((s, i) => ({ s, v: answers[i] }))
      .filter(({ s, v }) => s.gebied === g.id && v >= 3)
      .sort((a, b) => b.v - a.v)
      .map(({ s, v }) => ({ text: s.text, answer: labelFor(v), v }));
    return { g, score, max: g.count * 4, level: interpret(g, score), ratio: (score - g.count) / (g.count * 3), herkend };
  });
  const sorted = [...rows].sort((a, b) => RANK[b.level] - RANK[a.level] || b.ratio - a.ratio);
  const leaks = rows.filter((r) => r.level === "high").length;
  return { rows, sorted, leaks, topLine: energyTopLine(leaks) };
}

function energiescanMail(firstName: string, answers: number[] | null, admin?: AdminInfo): Mail {
  const subject = "Je uitslag van de Ondernemers-energiescan";
  const footer = "Je krijgt deze mail omdat je je uitslag van de Ondernemers-energiescan opvroeg op gewoonanders.nu.";
  const naam = firstName ? `, ${firstName}` : "";

  if (!answers) {
    return layout({
      subject,
      preheader: "Je uitslag staat op de site.",
      dateLine: dateNl(),
      admin,
      footer,
      sections: [
        hero("Ondernemers-energiescan", `Dank je wel${naam}.`, "Je uitslag staat op de site, op het apparaat waarop je de scan deed."),
        card([button("Naar je uitslag", `${SITE_URL}/energiescan`)]),
        signOff(firstName),
      ],
    });
  }

  const { sorted, rows, leaks, topLine } = energiescanUitslag(answers);
  const count = (l: Interpretation) => rows.filter((r) => r.level === l).length;
  const chips = (["high", "mid", "low"] as const)
    .filter((l) => count(l) > 0)
    .map((l) => ({ level: l, text: `${count(l)} × ${LEVEL[l].label}` }));

  const intro = card([
    para(`Hoi${firstName ? ` ${firstName}` : ""},`),
    para(
      "Je hebt 18 stellingen beantwoord over hoe je werk op je inwerkt. Hieronder lees je per gebied wat je antwoorden zeggen, welke stellingen je zelf het sterkst herkende, en wat je deze week al anders kunt doen.",
    ),
    para(
      "Je hoeft niet alles te doen. Bij het gebied waar je begint staan drie kleine opties, en daar kies je er hooguit één van. Lees de rest rustig, en gerust in stukjes.",
      `color:${C.muted};`,
    ),
  ]);

  // In één oogopslag
  const overviewRows = sorted
    .map((r) => {
      const l = LEVEL[r.level];
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;"><tr><td valign="middle" style="font-family:${SANS};font-size:16px;font-weight:600;color:${C.ink};padding:0 0 7px;">${esc(r.g.title)}</td><td valign="middle" align="right" style="padding:0 0 7px;">${pill(r.level)}</td></tr><tr><td colspan="2">${bar((r.score / r.max) * 100, l.fill)}</td></tr><tr><td colspan="2" style="padding:5px 0 0;font-family:${SANS};font-size:13px;color:${C.muted};">${r.score} van ${r.max} punten</td></tr></table>`;
    })
    .join("");
  const overview: Section = {
    html: card([h3("In één oogopslag"), { html: `<div style="height:8px;font-size:0;line-height:8px;">&nbsp;</div>${overviewRows}`, text: "" }]).html,
    text: ["IN ÉÉN OOGOPSLAG", ...sorted.map((r) => `- ${r.g.title}: ${r.score} van ${r.max} (${LEVEL[r.level].label})`)].join("\n"),
  };

  // Waar je begint
  const start = sorted[0];
  const startV = energiescanVerdieping[start.g.id];
  const startSection: Section | null =
    start.level === "low"
      ? card(
          [
            label("Waar je staat"),
            h3("Geen gebied dat om aandacht schreeuwt"),
            para("In geen van de vijf gebieden lekt nu duidelijk energie weg. Kijk vooral wat je nu goed doet, zodat je dat vasthoudt als het drukker wordt."),
          ],
          { bg: C.greenTint, border: C.greenTint, accent: C.green },
        )
      : card(
          [
            label("Waar je begint"),
            h3(start.g.title),
            para("Hier komen je antwoorden het hoogst uit. Als je maar één ding oppakt, begin dan hier."),
            para(
              startV?.experimenten.length
                ? "Hieronder lees je wat er bij dit gebied speelt, met drie kleine opties om uit te kiezen."
                : "Hieronder lees je wat er bij dit gebied speelt.",
              `color:${C.muted};font-size:15px;`,
            ),
          ],
          { bg: C.greenTint, border: C.greenTint, accent: C.green },
        );

  // Per gebied
  const details: Section[] = sorted.map((r, idx) => {
    const res = r.g.results[r.level];
    const mode = r.level === "low" ? "rust" : idx === 0 ? "start" : "kort";
    const blocks: Block[] = [
      {
        html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 4px;"><tr><td valign="top"><p style="margin:0 0 4px;font-family:${SANS};font-size:12px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:${C.muted};">Gebied ${r.g.id} van 5</p></td><td valign="top" align="right">${pill(r.level)}</td></tr></table>`,
        text: `GEBIED ${r.g.id} VAN 5 · ${LEVEL[r.level].label.toUpperCase()}`,
      },
      h2(r.g.title),
      para(r.g.subtitle, `color:${C.muted};font-size:15px;`),
      { html: `<div style="padding:2px 0 6px;">${bar((r.score / r.max) * 100, LEVEL[r.level].fill)}</div><p style="margin:0 0 18px;font-family:${SANS};font-size:13px;color:${C.muted};">${r.score} van ${r.max} punten</p>`, text: `${r.score} van ${r.max} punten` },
      h3(res.title),
      para(res.text),
    ];
    if (r.herkend.length) {
      blocks.push(label(r.herkend.length === 1 ? "Dit herkende je sterk" : "Dit herkende je het sterkst"), quotes(r.herkend));
    }
    blocks.push(...verdiepingBlocks(energiescanVerdieping[r.g.id], mode));
    if (r.g.id === 2 && r.level === "high" && energieZorgNoot) {
      blocks.push({
        html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 14px;"><tr><td style="background:${C.sand};border-radius:12px;padding:14px 16px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.body};">${esc(energieZorgNoot)}</td></tr></table>`,
        text: energieZorgNoot,
      });
    }
    return card(blocks);
  });

  const nietIs = card([
    label("Wat deze scan wel en niet is", C.muted),
    para(
      "Deze scan is een momentopname, geen diagnose en geen oordeel. Hij laat zien waar je energie op dit moment naartoe gaat. Je hoeft geen diagnose te hebben om hier iets aan te hebben. Doe de scan over een paar maanden nog eens, dan zie je wat er veranderd is.",
    ),
    arrowLink("Doe de scan opnieuw", `${SITE_URL}/energiescan`),
  ]);

  const sections = [
    hero("Ondernemers-energiescan", `Hier zit je energie nu${naam}.`, topLine, chips),
    intro,
    overview,
    ...(startSection ? [startSection] : []),
    ...details,
    nietIs,
    kennismaking(
      firstName,
      leaks > 0
        ? "Een uitslag op papier is één ding. Uitzoeken wat jij er in je eigen werkweek mee doet, gaat makkelijker samen."
        : "Ook als het nu goed gaat, kan het helpen om samen te kijken hoe je dat zo houdt als je bedrijf groeit.",
    ),
    signOff(firstName),
  ];

  return layout({ subject, preheader: topLine, dateLine: dateNl(), admin, footer, sections });
}

/* ====================================================================== */
/* Masking-check                                                          */
/* ====================================================================== */

/** Gemiddelde per context → niveau, dezelfde grenzen als de totaalscore per stelling. */
function contextLevel(avg: number): Interpretation {
  if (avg >= 3) return "high";
  if (avg >= 2) return "mid";
  return "low";
}
const CONTEXT_LABEL: Record<Interpretation, string> = { high: "kost je veel", mid: "kost je soms", low: "kost je weinig" };

export function maskingUitslag(answers: number[]) {
  const total = answers.reduce((a, b) => a + b, 0);
  const max = situaties.length * 4;
  const level = interpretTotal(total);
  const labelFor = (v: number) => maskingAnswerOptions.find((o) => o.value === v)?.label ?? String(v);
  const contexts = Array.from(new Set(situaties.map((s) => s.context))).map((ctx) => {
    const items = situaties
      .map((s, i) => ({ s, v: answers[i] }))
      .filter(({ s }) => s.context === ctx)
      .sort((a, b) => b.v - a.v);
    const sum = items.reduce((a, b) => a + b.v, 0);
    const avg = sum / items.length;
    return {
      ctx,
      sum,
      max: items.length * 4,
      avg,
      level: contextLevel(avg),
      items: items.map(({ s, v }) => ({ text: s.text, answer: labelFor(v), v })),
    };
  });
  contexts.sort((a, b) => b.avg - a.avg || b.sum - a.sum);
  return { total, max, level, result: totalInterpretations[level], contexts, top: topSituaties(answers, 3), labelFor };
}

function maskingMail(firstName: string, answers: number[] | null, admin?: AdminInfo): Mail {
  const subject = "Je uitslag van de Masking-check";
  const footer = "Je krijgt deze mail omdat je je uitslag van de Masking-check opvroeg op gewoonanders.nu.";
  const naam = firstName ? `, ${firstName}` : "";

  if (!answers) {
    return layout({
      subject,
      preheader: "Je uitslag staat op de site.",
      dateLine: dateNl(),
      admin,
      footer,
      sections: [
        hero("Masking-check", `Dank je wel${naam}.`, "Je uitslag staat op de site, op het apparaat waarop je de check deed."),
        card([button("Naar je uitslag", `${SITE_URL}/masking-check`)]),
        signOff(firstName),
      ],
    });
  }

  const u = maskingUitslag(answers);
  const zwaar = u.contexts.filter((c) => c.level !== "low");

  const intro = card([
    para(`Hoi${firstName ? ` ${firstName}` : ""},`),
    para(
      "Je hebt bij 12 werksituaties aangegeven hoe vaak je jezelf aanpast om er sociaal soepel uit te zien. Hieronder zie je waar dat je het meest kost, waarom dat zo is, en wat je deze week kunt proberen.",
    ),
    para(
      "Je hoeft niet alles te doen. Bij de situaties waar je begint staan een paar kleine opties, en daar kies je er hooguit één van.",
      `color:${C.muted};`,
    ),
  ]);

  const kader: Section = card([
    label("Wat masking is"),
    para(maskingKader.wat),
    para(maskingKader.doel),
    arrowLink(maskingKader.lees.titel, `${SITE_URL}${maskingKader.lees.href}`),
    { html: `<div style="height:8px;line-height:8px;font-size:0;">&nbsp;</div>`, text: "" },
  ]);

  const totalBlock: Section = card([
    label("Je totaalscore"),
    {
      html: `<p style="margin:0 0 10px;font-family:${SERIF};font-size:44px;line-height:1;color:${C.ink};">${u.total}<span style="font-family:${SANS};font-size:16px;color:${C.muted};"> van ${u.max}</span></p>${bar((u.total / u.max) * 100, LEVEL[u.level].fill, 10)}<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>`,
      text: `${u.total} van ${u.max}`,
    },
    h3(`${u.result.title}.`),
    para(u.result.text),
  ]);

  const ctxRows = u.contexts
    .map(
      (c) =>
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;"><tr><td valign="middle" style="font-family:${SANS};font-size:16px;font-weight:600;color:${C.ink};padding:0 0 7px;">${esc(c.ctx)}</td><td valign="middle" align="right" style="padding:0 0 7px;">${pill(c.level, CONTEXT_LABEL[c.level])}</td></tr><tr><td colspan="2">${bar((c.sum / c.max) * 100, LEVEL[c.level].fill)}</td></tr><tr><td colspan="2" style="padding:5px 0 0;font-family:${SANS};font-size:13px;color:${C.muted};">${c.items.length === 1 ? "1 situatie" : `${c.items.length} situaties`} &middot; ${c.sum} van ${c.max} punten</td></tr></table>`,
    )
    .join("");
  const overview: Section = {
    html: card([h3("Waar masking je het meest kost"), para("Per soort situatie, van zwaar naar licht.", `color:${C.muted};font-size:15px;`), { html: ctxRows, text: "" }]).html,
    text: ["WAAR MASKING JE HET MEEST KOST", ...u.contexts.map((c) => `- ${c.ctx}: ${c.sum} van ${c.max} (${CONTEXT_LABEL[c.level]})`)].join("\n"),
  };

  const startCtx = zwaar[0];
  const startV = startCtx ? maskingVerdieping[startCtx.ctx] : undefined;
  const startSection: Section | null = startCtx
    ? card(
        [
          label("Waar je begint"),
          h3(startCtx.ctx),
          para("Hier kost masking je het meest. Als je maar één ding oppakt, begin dan hier."),
          para(
            startV?.experimenten.length ? "Hieronder lees je waarom, met een paar kleine opties om uit te kiezen." : "Hieronder lees je waarom.",
            `color:${C.muted};font-size:15px;`,
          ),
        ],
        { bg: C.greenTint, border: C.greenTint, accent: C.green },
      )
    : null;

  const details: Section[] = zwaar.slice(0, 3).map((c, idx) => {
    const zwaarste = c.items.filter((i) => i.v >= 3);
    const blocks: Block[] = [
      {
        html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 4px;"><tr><td valign="top"><p style="margin:0 0 4px;font-family:${SANS};font-size:12px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;color:${C.muted};">Situaties</p></td><td valign="top" align="right">${pill(c.level, CONTEXT_LABEL[c.level])}</td></tr></table>`,
        text: `SITUATIES · ${CONTEXT_LABEL[c.level].toUpperCase()}`,
      },
      h2(c.ctx),
    ];
    if (zwaarste.length) blocks.push(label("Waar het je kost"), quotes(zwaarste));
    blocks.push(...verdiepingBlocks(maskingVerdieping[c.ctx], idx === 0 ? "start" : "kort"));
    return card(blocks);
  });

  const alles: Section = card([
    h3("Al je antwoorden op een rij"),
    para("Om later op terug te kijken.", `color:${C.muted};font-size:15px;`),
    {
      html: `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 14px;">${situaties
        .map(
          (s, i) =>
            `<tr><td valign="top" style="padding:9px 12px 9px 0;border-top:1px solid ${C.line};font-family:${SANS};font-size:14px;line-height:1.5;color:${C.body};">${esc(s.text)}</td><td valign="top" align="right" style="padding:9px 0;border-top:1px solid ${C.line};font-family:${SANS};font-size:13px;font-weight:600;color:${answers[i] >= 3 ? C.green : C.muted};white-space:nowrap;">${esc(u.labelFor(answers[i]))}</td></tr>`,
        )
        .join("")}</table>`,
      text: situaties.map((s, i) => `- ${s.text} (${u.labelFor(answers[i]).toLowerCase()})`).join("\n"),
    },
  ]);

  const nietIs = card([
    label("Wat deze check wel en niet is", C.muted),
    para(
      "Deze check is een momentopname, geen diagnose en geen oordeel. Je hoeft geen diagnose te hebben om hier iets aan te hebben. Masking is geen fout die je moet afleren. Het is werk dat je brein levert, en dat werk mag je zien en meetellen.",
    ),
    arrowLink("Doe de check opnieuw", `${SITE_URL}/masking-check`),
  ]);

  const sections = [
    hero("Masking-check", `${u.result.title}${naam}.`, `Je totaalscore is ${u.total} van ${u.max}.`),
    intro,
    totalBlock,
    kader,
    overview,
    ...(startSection ? [startSection] : []),
    ...details,
    alles,
    nietIs,
    kennismaking(firstName, "Zien waar masking je energie kost is stap één. Uitzoeken hoe je je werk zo inricht dat het minder hoeft, gaat makkelijker samen."),
    signOff(firstName),
  ];

  return layout({ subject, preheader: u.result.title, dateLine: dateNl(), admin, footer, sections });
}

/* ====================================================================== */
/* Downloads                                                              */
/* ====================================================================== */

function downloadMail(
  o: {
    firstName: string;
    subject: string;
    preheader: string;
    title: string;
    lead: string;
    buttonLabel: string;
    pdfPath: string;
    advice: string;
    what: string;
  },
  admin?: AdminInfo,
): Mail {
  return layout({
    subject: o.subject,
    preheader: o.preheader,
    dateLine: dateNl(),
    admin,
    footer: `Je krijgt deze mail omdat je ${o.what} opvroeg op gewoonanders.nu.`,
    sections: [
      hero("Gratis werkblad", o.title, o.lead),
      card([para(`Hoi${o.firstName ? ` ${o.firstName}` : ""},`), para("Hier is je werkblad. Je kunt het direct openen of downloaden."), button(o.buttonLabel, `${SITE_URL}${o.pdfPath}`), { html: `<div style="height:10px;font-size:0;line-height:10px;">&nbsp;</div>`, text: "" }, label("Zo haal je er het meeste uit"), para(o.advice)]),
      kennismaking(o.firstName, "Merk je tijdens het invullen dat er meer speelt?"),
      signOff(o.firstName),
    ],
  });
}

export function buildVisitorEmail(tag: Tag, firstName: string, answers: number[] | null, admin?: AdminInfo): Mail {
  switch (tag) {
    case "prijzen-spiekbriefje":
      return downloadMail(
        {
          firstName,
          subject: "Je Prijzen-spiekbriefje",
          preheader: "Vijf zinnen voor je volgende prijsgesprek.",
          title: "Je Prijzen-spiekbriefje",
          lead: "Vijf zinnen om je prijs te noemen, te verdedigen en nee te zeggen, zonder dat je het op het moment zelf hoeft te bedenken.",
          buttonLabel: "Download het spiekbriefje",
          pdfPath: "/prijzen-spiekbriefje.pdf",
          advice:
            "Pas de zinnen aan tot ze klinken zoals jij praat en zeg ze een keer hardop. Leg het briefje daarna ergens neer waar je het tijdens een gesprek kunt zien.",
          what: "het Prijzen-spiekbriefje",
        },
        admin,
      );
    case "mijn-week-mijn-brein":
      return downloadMail(
        {
          firstName,
          subject: "Je werkblad Mijn week, mijn brein",
          preheader: "Een week bijhouden, daarna zie je je patroon.",
          title: "Mijn week, mijn brein",
          lead: "Een vel waarop je een week lang bijhoudt wat je werk je kost en wat het je geeft.",
          buttonLabel: "Download het werkblad",
          pdfPath: "/mijn-week-mijn-brein.pdf",
          advice:
            "Drie keer per dag twee minuten is genoeg: hoe vol je hoofd is, hoe scherp je focus is en of je taak iets opleverde of vooral kostte. Vul het in op het moment zelf, niet achteraf. Aan het eind van de week zie je je eigen patroon.",
          what: "het werkblad Mijn week, mijn brein",
        },
        admin,
      );
    case "energiescan":
      return energiescanMail(firstName, answers, admin);
    case "masking-check":
      return maskingMail(firstName, answers, admin);
  }
}

/** Eén regel met de kern van de uitslag, voor het kader in de kopie. */
export function kernVanUitslag(tag: Tag, answers: number[] | null): string | undefined {
  if (!answers) return tag === "energiescan" || tag === "masking-check" ? "Geen geldige antwoorden ontvangen" : undefined;
  if (tag === "energiescan") {
    const { sorted, topLine } = energiescanUitslag(answers);
    const lek = sorted.filter((r) => r.level === "high").map((r) => r.g.title.toLowerCase());
    return lek.length ? `${topLine.split(".")[0]}: ${lek.join(", ")}` : topLine;
  }
  if (tag === "masking-check") {
    const u = maskingUitslag(answers);
    const zwaar = u.contexts.filter((c) => c.level === "high").map((c) => c.ctx.toLowerCase());
    return `${u.total} van ${u.max}, ${u.result.title.toLowerCase()}${zwaar.length ? `. Zwaarst: ${zwaar.join(", ")}` : ""}`;
  }
  return undefined;
}

/** De kopie voor hallo@: dezelfde mail als de bezoeker, met het kader erboven. */
export function buildAdminCopy(opts: {
  tag: Tag;
  email: string;
  firstName: string;
  answers: number[] | null;
  when: string;
}): Mail {
  const { tag, email, firstName, answers, when } = opts;
  const admin: AdminInfo = { firstName, email, when, scan: TAG_LABEL[tag], kern: kernVanUitslag(tag, answers) };
  const mail = buildVisitorEmail(tag, firstName, answers, admin);
  const wie = firstName ? `${firstName} (${email})` : email;
  return { ...mail, subject: `Kopie · ${TAG_LABEL[tag]} · ${wie}` };
}
