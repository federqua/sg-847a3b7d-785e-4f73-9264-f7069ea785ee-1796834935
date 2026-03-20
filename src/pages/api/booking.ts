import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Metodo non consentito" });
  }

  try {
    const {
      date,
      names,
      groomAddress,
      brideAddress,
      time,
      church,
      partyLocation,
      services,
      totalPrice,
      billingInfo,
    } = req.body;

    const RESEND_API_KEY = process.env.RESEND_API_KEY;

    // Formattazione lista servizi
    const servicesList = Object.entries(services)
      .filter(([_, isSelected]) => isSelected)
      .map(([key]) => key)
      .join(", ");

    const emailBody = `
Nuova Prenotazione Matrimonio!

GLI SPOSI
---------
Nomi: ${names}
Data del matrimonio: ${date}
Orario di inizio cerimonia: ${time}

LE LOCATION
-----------
Indirizzo preparazione sposo: ${groomAddress || "Non specificato"}
Indirizzo preparazione sposa: ${brideAddress || "Non specificato"}
Chiesa / Luogo Cerimonia: ${church || "Non specificato"}
Location della festa: ${partyLocation || "Non specificata"}

I SERVIZI SCELTI
----------------
Servizi confermati: ${servicesList || "Nessun servizio extra selezionato"}
Totale preventivo concordato: ${totalPrice}

AMMINISTRAZIONE
---------------
Dati per la fatturazione: 
${billingInfo}
    `;

    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY mancante. Simulo l'invio della prenotazione:", emailBody);
      return res.status(200).json({ success: true, simulated: true });
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Prenotazioni <noreply@frontpagestudio.it>",
        to: ["federico@frontpagestudio.it"],
        subject: `Nuova Prenotazione Matrimonio: ${names} - ${date}`,
        text: emailBody,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Resend API error:", errorData);
      return res.status(400).json({ message: "Errore nell'invio email: " + (errorData.message || "Errore sconosciuto") });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Errore API Prenotazione:", error);
    return res.status(500).json({ message: "Errore interno del server" });
  }
}