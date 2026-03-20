import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { name, email, phone, date, location, message } = req.body;

  // Validazione
  if (!name || !email || !message) {
    return res.status(400).json({ message: "Campi obbligatori mancanti" });
  }

  // Validazione email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Email non valida" });
  }

  // Validazione lunghezza
  if (name.length < 2) {
    return res.status(400).json({ message: "Il nome è troppo corto" });
  }

  if (message.length < 10) {
    return res.status(400).json({ message: "Il messaggio è troppo corto" });
  }

  try {
    // Configurazione Resend
    const RESEND_API_KEY = process.env.RESEND_API_KEY;
    
    if (!RESEND_API_KEY) {
      console.log("RESEND_API_KEY non configurata, uso modalità debug");
      console.log("📧 Nuova richiesta contatto:", {
        name,
        email,
        phone: phone || "Non fornito",
        date: date || "Non specificata",
        message,
        timestamp: new Date().toISOString(),
      });
      
      // Simula successo in sviluppo
      return res.status(200).json({ 
        success: true,
        message: "Messaggio inviato con successo! (Modalità debug - configura RESEND_API_KEY per invio reale)" 
      });
    }

    // Invio email con Resend
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Frontpage Studio Contatti <onboarding@resend.dev>",
        to: ["federico@frontpagestudio.it"],
        reply_to: email,
        subject: `Nuova richiesta da ${name}`,
        html: `
          <h2>Nuova richiesta di contatto</h2>
          <p><strong>Nome:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Telefono:</strong> ${phone || "Non fornito"}</p>
          <p><strong>Data matrimonio:</strong> ${date || "Non specificata"}</p>
          <p><strong>Location:</strong> ${location || "Non specificata"}</p>
          <hr/>
          <p><strong>Messaggio:</strong></p>
          <p>${message.replace(/\n/g, "<br/>")}</p>
        `,
        text: `
Nuova richiesta di contatto

Nome: ${name}
Email: ${email}
Telefono: ${phone || "Non fornito"}
Data matrimonio: ${date || "Non specificata"}
Location: ${location || "Non specificata"}

Messaggio:
${message}
        `,
      }),
    });

    if (response.ok) {
      return res.status(200).json({ 
        success: true,
        message: "Messaggio inviato con successo! Ti risponderò entro 24 ore." 
      });
    } else {
      const errorData = await response.json();
      console.error("Errore Resend:", errorData);
      throw new Error("Errore nell'invio email");
    }

  } catch (error) {
    console.error("Errore invio email:", error);
    return res.status(500).json({ 
      success: false,
      message: "Si è verificato un errore nell'invio. Riprova più tardi o contattami direttamente." 
    });
  }
}