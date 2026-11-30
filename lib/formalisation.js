// Démarches de formalisation d'une entreprise au Sénégal, partagé par l'écran et le serveur.
// auto : l'étape se coche toute seule à partir des informations du logiciel.
// employees : l'étape ne compte que si l'entreprise a des employés.
export const LEGAL_FORMS = [
  ['informel', 'Pas encore formalisée'],
  ['ei', 'Entreprise individuelle'],
  ['gie', 'GIE (groupement d’intérêt économique)'],
  ['suarl', 'SUARL (SARL à associé unique)'],
  ['sarl', 'SARL'],
  ['sas', 'SAS'],
  ['sa', 'SA'],
  ['cooperative', 'Société coopérative'],
  ['association', 'Association'],
];
export const legalLabel = (k) => LEGAL_FORMS.find((x) => x[0] === k)?.[1] || k || '';

export const STEPS = [
  { k: 'forme', l: 'Choisir la forme juridique', h: 'Entreprise individuelle pour une personne seule, GIE pour un groupement, SARL ou SUARL pour une société.', auto: true },
  { k: 'statuts', l: 'Statuts ou acte constitutif signés', h: 'Obligatoire pour un GIE, une SARL ou une SUARL. Pas besoin pour une entreprise individuelle.', company: true },
  { k: 'ninea', l: 'Obtenir le NINEA', h: 'Identifiant national de l’entreprise, demandé en ligne.', link: ['https://e-ninea.ansd.sn', 'e-ninea.ansd.sn'], ref: true },
  { k: 'rccm', l: 'Immatriculation au RCCM', h: 'Registre du commerce, au guichet unique de l’APIX ou au greffe. Un GIE s’immatricule aussi.', link: ['https://www.creationdentreprise.sn', 'creationdentreprise.sn (APIX)'], ref: true },
  { k: 'banque', l: 'Ouvrir un compte bancaire professionnel', h: 'Au nom de l’entreprise, pour séparer l’argent de l’entreprise et l’argent personnel.' },
  { k: 'factures', l: 'Factures avec NINEA et RCCM', h: 'Se coche tout seul quand le NINEA et le RCCM sont enregistrés : ils s’impriment sur vos factures et reçus.', auto: true },
  { k: 'caisse', l: 'Tenir les recettes et dépenses', h: 'Se coche tout seul quand vous avez enregistré des entrées ou sorties d’argent ce mois-ci.', auto: true },
  { k: 'ipres', l: 'Affilier l’entreprise à l’IPRES', h: 'Retraite des employés. Obligatoire dès le premier salarié.', employees: true, ref: true },
  { k: 'css', l: 'Affilier l’entreprise à la CSS', h: 'Prestations familiales et accidents du travail. Obligatoire dès le premier salarié.', employees: true, ref: true },
  { k: 'contrats', l: 'Contrats de travail écrits', h: 'Un contrat pour chaque employé (CDI, CDD…).', employees: true },
  { k: 'sanitaire', l: 'Autorisation FRA (si vous transformez des aliments)', h: 'Autorisation de fabrication et de mise en vente, au Ministère du Commerce (Division de la Consommation). Une fois enregistré, le n° s’imprime sur vos étiquettes : « AUT. FRA N°… ».', optional: true, ref: true },
];

// company : ligne de la table companies ; ctx : { employees, cash_month }
export function stepStates(company, ctx = {}) {
  const f = company?.formalisation || {};
  const s = f.steps || {};
  const form = company?.legal_form;
  return STEPS.map((st) => {
    let done = !!s[st.k]?.done;
    let applies = true;
    if (st.k === 'forme') done = !!form && form !== 'informel';
    if (st.k === 'factures') done = !!(company?.ninea && company?.rccm);
    if (st.k === 'caisse') done = Number(ctx.cash_month) > 0;
    if (st.k === 'ninea' && company?.ninea) done = true;
    if (st.k === 'rccm' && company?.rccm) done = true;
    if (st.k === 'ipres' && company?.ipres_number) done = true;
    if (st.k === 'css' && company?.css_number) done = true;
    if (st.k === 'sanitaire' && company?.fra_number) done = true;
    if (st.employees && !(Number(ctx.employees) > 0)) applies = false;
    if (st.k === 'statuts' && form === 'ei') applies = false;
    if (st.optional && !s[st.k]?.applies) applies = !!s[st.k]?.done || (st.k === 'sanitaire' && !!company?.fra_number);
    return { ...st, ...(s[st.k] || {}), done, applies };
  });
}

export function progress(company, ctx) {
  const st = stepStates(company, ctx).filter((x) => x.applies);
  const done = st.filter((x) => x.done).length;
  return { done, total: st.length, pct: st.length ? Math.round((done / st.length) * 100) : 0 };
}
