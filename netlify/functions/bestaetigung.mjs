// Schickt nach jeder geprüften Anfrage (Netlify Forms) zwei E-Mails:
// die Anfrage als Tabelle an den Fotografen und eine kurze Bestätigung an den Absender.
// Aktiv erst, wenn in Netlify unter "Environment variables" gesetzt sind:
//   MAIL_ADRESSE   z. B. die Gmail-Adresse, von der die Bestätigung kommt
//   MAIL_PASSWORT  bei Gmail ein App-Passwort (nicht das normale Passwort)
//   MAIL_SERVER    nur bei einem anderen Anbieter als Gmail (Port 465)
//   MAIL_EMPFAENGER  nur wenn die Anfragen an eine andere Adresse als MAIL_ADRESSE gehen sollen
import nodemailer from "nodemailer";

const ADRESSE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

const html = (t) => t.replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);

// Formularfeld als Text. Leere Felder kommen von der Webseite als Strich an.
function wert(daten, feld) {
  const t = String(daten[feld] ?? "").trim();
  return t === "–" ? "" : t;
}

export function anfrage(daten, absender, empfaenger) {
  const feld = (name) => wert(daten, name);
  const email = ADRESSE.test(feld("email")) ? feld("email") : "";
  const mailto = encodeURIComponent(email).replace("%40", "@");
  const name = feld("Name").replace(/\s+/g, " ");
  const datum = feld("Wunschdatum").replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3.$2.$1");
  const nachricht = feld("Nachricht");
  const zeilen = [
    ["Name", name],
    ["E-Mail", feld("email")],
    ["Leistung", feld("Leistung").replace(/,\s*/g, ", ")],
    ["Sonstiges", feld("Sonstiges")],
    ["Foto / Video", feld("Foto oder Video")],
    ["Datum", datum],
    ["Ort", feld("Ort")],
    ["Budget", feld("Budget")],
  ].filter(([, w]) => w);

  const rand = "border-bottom:1px solid #d5dade;";
  const grund = (i) => (i % 2 ? "" : "background:#eef1f3;");
  const inhalt = (titel, w) =>
    titel === "E-Mail" && email ? `<a href="mailto:${html(mailto)}">${html(email)}</a>` : html(w);
  const tabelle = zeilen
    .map(([titel, w], i) => `<tr style="${grund(i)}"><th align="left" valign="top" style="${rand}padding:7px 10px;width:96px;font-weight:bold;">${titel}</th><td valign="top" style="${rand}padding:7px 10px;word-break:break-word;">${inhalt(titel, w)}</td></tr>`)
    .join("\n");
  const nachrichtZeile = nachricht
    ? `<tr style="${grund(zeilen.length)}"><td colspan="2" style="${rand}padding:7px 10px;word-break:break-word;"><strong>Nachricht</strong><br>${html(nachricht).replace(/\r?\n/g, "<br>")}</td></tr>`
    : "";
  const antworten = email
    ? `<p style="margin:18px 0;"><a href="mailto:${html(mailto)}?subject=${html(encodeURIComponent("Deine Anfrage bei Julian Luttenberger"))}" style="display:inline-block;padding:9px 18px;border-radius:999px;background:#f08a55;color:#172a39;font-weight:bold;text-decoration:none;">Antworten</a></p>`
    : "";

  return {
    from: { name: "Anfrage Webseite", address: absender },
    to: empfaenger,
    ...(email && { replyTo: email }),
    subject: ["Anfrage: " + (feld("Leistung") || "Webseite"), datum, name].filter(Boolean).join(" · ").slice(0, 200),
    text: `Hallo Julian,

über deine Webseite ist eine neue Anfrage gekommen. Hier alles im Überblick:

${zeilen.map(([titel, w]) => `${titel}: ${w}`).join("\n")}

Nachricht:
${nachricht}
`,
    html: `<div lang="de" style="max-width:480px;font:14px/1.45 Arial,Helvetica,sans-serif;">
<p style="margin:0 0 14px;">Hallo Julian,<br>über deine Webseite ist eine neue Anfrage gekommen. Hier alles im Überblick:</p>
<table cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;font:14px/1.45 Arial,Helvetica,sans-serif;">
${tabelle}
${nachrichtZeile}
</table>
${antworten}
</div>`,
  };
}

// Der Text enthält bewusst nichts aus der Nachricht, damit niemand über das
// Formular fremde Inhalte an beliebige Adressen verschicken kann.
export function bestaetigung(daten, absender) {
  const an = String(daten.email || "").trim();
  if (!ADRESSE.test(an)) return null;
  const name = String(daten.Name || "").trim();
  const anrede = /^[\p{L} '’-]{2,40}$/u.test(name) ? `Hallo ${name}` : "Hallo";
  return {
    from: { name: "Julian Luttenberger", address: absender },
    to: an,
    subject: "Danke für deine Anfrage",
    text: `${anrede},

danke für deine Anfrage! Sie ist bei mir angekommen. Ich melde mich meist innerhalb von 24 Stunden bei dir.

Wenn dir noch etwas einfällt, antworte einfach auf diese E-Mail.

Liebe Grüße
Julian Luttenberger
Foto & Video

Du hast keine Anfrage geschickt? Dann hat jemand deine Adresse eingetragen und du kannst diese E-Mail ignorieren.
`,
    headers: { "Auto-Submitted": "auto-replied" },
  };
}

export default {
  async formSubmitted(event) {
    const { MAIL_ADRESSE, MAIL_PASSWORT, MAIL_SERVER, MAIL_EMPFAENGER } = process.env;
    if (!MAIL_ADRESSE || !MAIL_PASSWORT) {
      console.log("E-Mail-Versand nicht eingerichtet, es wird nichts verschickt.");
      return;
    }
    const versand = nodemailer.createTransport({
      host: MAIL_SERVER || "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: MAIL_ADRESSE, pass: MAIL_PASSWORT },
    });
    // Zuerst die Anfrage. Scheitert sie, bricht die Funktion ab und der Fehler steht im Netlify-Protokoll.
    await versand.sendMail(anfrage(event.data, MAIL_ADRESSE, MAIL_EMPFAENGER || MAIL_ADRESSE));
    const antwort = bestaetigung(event.data, MAIL_ADRESSE);
    if (!antwort) return;
    // Nur melden, nicht abbrechen: ein neuer Versuch würde die Anfrage doppelt schicken
    await versand.sendMail(antwort).catch((e) => console.error("Bestätigung nicht verschickt:", e.message));
  },
};
