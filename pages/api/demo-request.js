import { q, one } from '../../lib/db';

// Formulaire public « Demander une démonstration » de la page de présentation.
// Champ piège « site » : rempli seulement par les robots. Au plus 5 demandes par heure et par adresse.
const clip = (v, n) => String(v || '').trim().slice(0, n) || null;
export default async function demoRequest(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Méthode non supportée' });
    const b = req.body || {};
    if (b.site) return res.json({ ok: true });
    const company = clip(b.company, 120), phone = clip(b.phone, 40);
    if (!company || !phone || phone.replace(/\D/g, '').length < 7) return res.status(400).json({ error: "Indiquez le nom de l'entreprise et un numéro de téléphone." });
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim().slice(0, 60);
    const r = await one("SELECT COUNT(*) AS c FROM demo_requests WHERE ip=$1 AND created_at > now() - interval '1 hour'", [ip]);
    if (Number(r.c) >= 5) return res.status(429).json({ error: 'Trop de demandes. Réessayez plus tard ou écrivez-nous sur WhatsApp.' });
    await q('INSERT INTO demo_requests (company,contact,phone,email,city,sector,size,message,ip) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [company, clip(b.contact, 120), phone, clip(b.email, 120), clip(b.city, 80), clip(b.sector, 80), clip(b.size, 40), clip(b.message, 1000), ip]);
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erreur serveur. Écrivez-nous sur WhatsApp.' });
  }
}
