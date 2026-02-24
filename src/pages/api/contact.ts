import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const { name, email, phone, date, message } = req.body;

  // Validazione base
  if (!name || !email || !message) {
    return res.status(400).json({ message: "Campi obbligatori mancanti" });
  }

  try {
    // Qui puoi integrare:
    // 1. SendGrid
    // 2. Resend
    // 3. Nodemailer con SMTP
    // 4. EmailJS
    
    // Per ora logghiamo e simuliamo successo
    console.log("📧 Nuova richiesta contatto:", {
      name,
      email,
      phone,
      date,
      message,
      timestamp: new Date().toISOString(),
    });

    // Esempio con SendGrid (da configurare):
    // await sgMail.send({
    //   to: "info@federqua.it",
    //   from: "noreply@frontpagestudio.it",
    //   subject: `Nuova richiesta da ${name}`,
    //   text: `Nome: ${name}\nEmail: ${email}\nTelefono: ${phone || "Non fornito"}\nData matrimonio: ${date || "Non specificata"}\n\nMessaggio:\n${message}`,
    // });

    return res.status(200).json({ message: "Messaggio inviato con successo!" });
  } catch (error) {
    console.error("Errore invio email:", error);
    return res.status(500).json({ message: "Errore durante l'invio" });
  }
}