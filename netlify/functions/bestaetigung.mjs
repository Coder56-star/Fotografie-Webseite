// Schickt nach jeder geprüften Anfrage (Netlify Forms) eine kurze Bestätigung an den Absender.
// Aktiv erst, wenn in Netlify unter "Environment variables" gesetzt sind:
//   MAIL_ADRESSE   z. B. die Gmail-Adresse, von der die Bestätigung kommt
//   MAIL_PASSWORT  bei Gmail ein App-Passwort (nicht das normale Passwort)
//   MAIL_SERVER    nur bei einem anderen Anbieter als Gmail (Port 465)
import nodemailer from "nodemailer";

// Der Text enthält bewusst nichts aus der Nachricht, damit niemand über das
// Formular fremde Inhalte an beliebige Adressen verschicken kann.
export function bestaetigung(daten, absender) {
  const an = String(daten.email || "").trim();
  if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(an)) return null;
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
    const { MAIL_ADRESSE, MAIL_PASSWORT, MAIL_SERVER } = process.env;
    if (!MAIL_ADRESSE || !MAIL_PASSWORT) {
      console.log("Bestätigung nicht eingerichtet, es wird nichts verschickt.");
      return;
    }
    const mail = bestaetigung(event.data, MAIL_ADRESSE);
    if (!mail) return;
    const versand = nodemailer.createTransport({
      host: MAIL_SERVER || "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: MAIL_ADRESSE, pass: MAIL_PASSWORT },
    });
    await versand.sendMail(mail);
  },
};
