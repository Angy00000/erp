// Cotisations sociales au Sénégal (IPRES et CSS), partagé par l'écran et le serveur.
// Les taux et plafonds sont modifiables par chaque entreprise (Formalisation → Charges sociales),
// car ils changent avec la loi et selon le secteur (taux accidents du travail).
export const DEFAULT_SOCIAL = {
  ipres_rg_employee: 5.6,   // IPRES régime général, part salarié (%)
  ipres_rg_employer: 8.4,   // part employeur (%)
  ipres_rg_ceiling: 432000, // plafond mensuel du régime général (FCFA)
  ipres_rcc_employee: 2.4,  // IPRES régime complémentaire cadres, part salarié (%)
  ipres_rcc_employer: 3.6,  // part employeur (%)
  ipres_rcc_ceiling: 1296000, // plafond mensuel du régime cadres (FCFA)
  css_pf: 7,                // CSS prestations familiales, employeur (%)
  css_at: 1,                // CSS accidents du travail, employeur (%) : 1, 3 ou 5 selon le risque
  css_ceiling: 63000,       // plafond mensuel CSS (FCFA)
};

export const SOCIAL_FIELDS = [
  ['ipres_rg_employee', 'IPRES régime général — part salarié (%)'],
  ['ipres_rg_employer', 'IPRES régime général — part employeur (%)'],
  ['ipres_rg_ceiling', 'Plafond mensuel IPRES régime général (FCFA)'],
  ['ipres_rcc_employee', 'IPRES cadres — part salarié (%)'],
  ['ipres_rcc_employer', 'IPRES cadres — part employeur (%)'],
  ['ipres_rcc_ceiling', 'Plafond mensuel IPRES cadres (FCFA)'],
  ['css_pf', 'CSS prestations familiales — employeur (%)'],
  ['css_at', 'CSS accidents du travail — employeur (%)'],
  ['css_ceiling', 'Plafond mensuel CSS (FCFA)'],
];

export const rates = (r) => ({ ...DEFAULT_SOCIAL, ...Object.fromEntries(Object.entries(r || {}).filter(([, v]) => v !== '' && v != null && !Number.isNaN(Number(v))).map(([k, v]) => [k, Number(v)])) });

const r0 = (v) => Math.round(v);

// gross : salaire brut du mois (base + primes) ; cadre : l'employé cotise aussi au régime cadres
export function computeSocial(gross, cadre, custom) {
  const R = rates(custom);
  const g = Math.max(0, Number(gross) || 0);
  const rg = Math.min(g, R.ipres_rg_ceiling);
  const rcc = cadre ? Math.max(0, Math.min(g, R.ipres_rcc_ceiling) - R.ipres_rg_ceiling) : 0;
  const css = Math.min(g, R.css_ceiling);
  const d = {
    ipres_employee: r0((rg * R.ipres_rg_employee + rcc * R.ipres_rcc_employee) / 100),
    ipres_employer: r0((rg * R.ipres_rg_employer + rcc * R.ipres_rcc_employer) / 100),
    css_employer: r0((css * (R.css_pf + R.css_at)) / 100),
  };
  return { ...d, employee: d.ipres_employee, employer: d.ipres_employer + d.css_employer };
}
