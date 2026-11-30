import { useState, useEffect } from 'react';
import { op, report, money, date, today } from '../../lib/client';
import { Tabs, Form, run, useData, toast, confirmDo } from '../ui';
import CrudTable from '../CrudTable';
import ActionModal from '../ActionModal';
import { LEGAL_FORMS, legalLabel, stepStates } from '../../lib/formalisation';
import { SOCIAL_FIELDS, rates } from '../../lib/social';
import { waLink } from '../Chrome';

// Formalisation : passer de l'informel au formel, puis le rester (démarches, charges sociales, membres du GIE, bilan pour la banque)
export default function Formalisation({ can, company, onCompany }) {
  const [tab, setTab] = useState('steps');
  const tabs = [['steps', 'Mes démarches'], ['due', 'Échéances'], ['social', 'Charges sociales'], ['members', 'Membres du GIE / groupement'], ['bilan', 'Bilan pour la banque']];
  return (
    <div>
      <Tabs value={tab} onChange={setTab} tabs={tabs} />
      {tab === 'steps' && <Steps onCompany={onCompany} />}
      {tab === 'due' && <Echeances company={company} />}
      {tab === 'social' && <Social can={can} company={company} onCompany={onCompany} />}
      {tab === 'members' && <Members company={company} />}
      {tab === 'bilan' && <Bilan />}
    </div>
  );
}

function Steps({ onCompany }) {
  const { data, reload } = useData(() => report('formalisation'), []);
  const [d, setD] = useState(null);
  useEffect(() => {
    if (!data) return;
    const c = data.company || {};
    setD({ legal_form: c.legal_form || 'informel', ninea: c.ninea || '', rccm: c.rccm || '', ipres_number: c.ipres_number || '', css_number: c.css_number || '', steps: { ...(c.formalisation?.steps || {}) } });
  }, [data]);
  if (!data || !d) return <div className="spinner">Chargement…</div>;
  const live = { ...data.company, ...d, formalisation: { ...(data.company.formalisation || {}), steps: d.steps } };
  const states = stepStates(live, data.ctx);
  const applies = states.filter((s) => s.applies);
  const done = applies.filter((s) => s.done).length;
  const pct = applies.length ? Math.round((done / applies.length) * 100) : 0;
  const setStep = (k, patch) => setD((x) => ({ ...x, steps: { ...x.steps, [k]: { ...(x.steps[k] || {}), ...patch } } }));
  const save = () => run(() => op('formalisation_save', d), 'Démarches enregistrées').then(() => { reload(); onCompany && onCompany(); });
  const refField = { ninea: 'ninea', rccm: 'rccm', ipres: 'ipres_number', css: 'css_number' };

  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="setup" style={{ marginBottom: 0 }}>
        <div className="setup-h">
          <div><b>Formalisation de l'entreprise</b><span>{done}/{applies.length} étapes · {pct} %</span></div>
          <div className="track"><div className="fill" style={{ width: `${pct}%` }} /></div>
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          Une entreprise formalisée peut facturer avec ses numéros officiels, ouvrir un compte bancaire, obtenir un crédit et répondre aux marchés.
          Le logiciel coche tout seul ce qu'il voit déjà (forme juridique, NINEA et RCCM enregistrés, caisse tenue). Cochez le reste au fur et à mesure.
        </p>
      </div>

      <div className="card card-pad">
        <h3>Forme juridique et numéros officiels</h3>
        <Form data={d} setData={setD} fields={[
          { k: 'legal_form', l: 'Forme juridique', t: 'select', opts: LEGAL_FORMS, req: true },
          { k: 'ninea', l: 'NINEA' }, { k: 'rccm', l: 'RCCM', ph: 'SN-DKR-2026-…' },
          { k: 'ipres_number', l: 'N° employeur IPRES' }, { k: 'css_number', l: 'N° employeur CSS' },
        ]} />
        {d.legal_form === 'gie' && <div className="note" style={{ marginTop: 10 }}>GIE : enregistrez les membres et leurs cotisations dans l'onglet « Membres du GIE / groupement ». Elles entrent directement en caisse.</div>}
      </div>

      <div className="card card-pad">
        <h3>Les étapes</h3>
        {states.map((s) => {
          const auto = s.auto || (refField[s.k] && d[refField[s.k]]);
          return (
            <div key={s.k} className="list-row" style={{ alignItems: 'flex-start', opacity: s.applies ? 1 : 0.55 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1 }}>
                <input type="checkbox" style={{ marginTop: 3, width: 18, height: 18 }} checked={s.done} disabled={!!auto}
                  onChange={(e) => setStep(s.k, { done: e.target.checked, applies: s.optional ? e.target.checked || s.applies : undefined })} />
                <div style={{ flex: 1 }}>
                  <div className="strong">{s.l} {s.done && <span className="badge green">Fait</span>} {!s.applies && <span className="badge gray">{s.employees ? 'Quand vous aurez des employés' : 'Pas nécessaire'}</span>}</div>
                  <div className="muted small">{s.h} {s.link && <a href={s.link[0]} target="_blank" rel="noreferrer">{s.link[1]}</a>}</div>
                  {!auto && s.applies && (
                    <div className="row" style={{ marginTop: 6, gap: 6, flexWrap: 'wrap' }}>
                      <input className="input sm" style={{ width: 150 }} type="date" value={d.steps[s.k]?.date || ''} onChange={(e) => setStep(s.k, { date: e.target.value })} title="Date" />
                      <input className="input sm" style={{ flex: 1, minWidth: 160 }} placeholder="Note (où en est la démarche…)" value={d.steps[s.k]?.note || ''} onChange={(e) => setStep(s.k, { note: e.target.value })} />
                    </div>
                  )}
                  {s.optional && !s.applies && <button className="btn sm ghost" onClick={() => setStep(s.k, { applies: true })}>Me concerne</button>}
                </div>
              </div>
            </div>
          );
        })}
        <div className="space" />
        <button className="btn primary" onClick={save}>Enregistrer</button>
        <span className="muted small" style={{ marginLeft: 10 }}>Forme juridique : {legalLabel(d.legal_form)}</span>
      </div>
    </div>
  );
}

function Social({ can, company, onCompany }) {
  const on = !!company?.social_enabled;
  const toggle = (v) => run(() => op('formalisation_save', { social_enabled: v }), v ? 'Calcul des cotisations activé' : 'Calcul des cotisations désactivé')
    .then(() => op('payroll_social_recalc', { period: today().slice(0, 7) }).catch(() => {}))
    .then(() => onCompany && onCompany());
  const choice = (
    <div className="card card-pad">
      <h3>Cotisations IPRES et CSS</h3>
      <p className="muted" style={{ marginTop: 0 }}>C'est un choix : beaucoup d'entreprises ne déclarent pas encore leurs employés. Tant que l'option est désactivée, le logiciel ne calcule rien et ne retire rien des salaires.</p>
      <label className="row" style={{ gap: 10, alignItems: 'center', cursor: 'pointer' }}>
        <input type="checkbox" style={{ width: 20, height: 20 }} checked={on} onChange={(e) => (e.target.checked || confirmDo('Désactiver le calcul ? Les cotisations des bulletins non payés du mois seront remises à zéro.')) && toggle(e.target.checked)} />
        <span className="strong">Calculer automatiquement les cotisations IPRES / CSS sur les salaires</span>
      </label>
      {on && <p className="muted small" style={{ marginBottom: 0 }}>Seuls les employés cochés « Déclaré à l'IPRES et à la CSS » (RH → Employés) sont concernés.</p>}
    </div>
  );
  if (!on) return <div className="grid" style={{ gap: 14 }}>{choice}</div>;
  return <SocialOn can={can} choice={choice} />;
}

function SocialOn({ can, choice }) {
  const [period, setPeriod] = useState(today().slice(0, 7));
  const { data, reload } = useData(() => report('social', { period }), [period]);
  const { data: f, reload: reloadF } = useData(() => report('formalisation'), []);
  const [pay, setPay] = useState(null);
  const [editRates, setEditRates] = useState(null);
  if (!data) return <div className="spinner">Calcul…</div>;
  const T = data.totals;
  const paidOf = (o) => data.paid.find((p) => p.organism === o);
  const R = rates(f?.company?.social_rates);
  const line = (o, label, amount, who) => {
    const p = paidOf(o);
    return (
      <div className="list-row">
        <div><span className="strong">{label}</span><div className="muted small">{who}</div></div>
        <div style={{ textAlign: 'right' }}>
          <div className="mono strong">{money(amount)}</div>
          {p ? <div className="small"><span className="badge green">Versé le {date(p.date)}</span>{can('caisse') && <button className="btn sm ghost" onClick={() => confirmDo('Annuler ce versement ? La sortie d’argent sera supprimée.') && run(() => op('social_unpay', { id: p.id }), 'Versement annulé').then(reload)}>Annuler</button>}</div>
            : amount > 0 && <button className="btn sm accent" onClick={() => setPay({ organism: o, amount: Math.round(amount) })}>Enregistrer le versement</button>}
        </div>
      </div>
    );
  };
  return (
    <div className="grid" style={{ gap: 14 }}>
      {choice}
      <div className="toolbar">
        <input type="month" className="input sm" value={period} onChange={(e) => setPeriod(e.target.value)} />
        <div className="grow" />
        <button className="btn" onClick={() => setEditRates({ ...R })}>Taux et plafonds</button>
      </div>
      {data.undeclared > 0 && <div className="note">{data.undeclared} employé(s) actif(s) ne sont pas cochés « Déclaré à l'IPRES / CSS » dans RH → Employés : aucune cotisation n'est calculée pour eux.</div>}
      <div className="grid g2">
        <div className="card card-pad">
          <h3>À verser pour {period}</h3>
          {line('ipres', 'IPRES (retraite)', T.ipres, `Part salariés ${money(data.rows.reduce((a, r) => a + Number(r.social_detail?.ipres_employee || 0), 0))} + part employeur ${money(data.rows.reduce((a, r) => a + Number(r.social_detail?.ipres_employer || 0), 0))}`)}
          {line('css', 'CSS (prestations familiales, accidents du travail)', T.css, 'Part employeur uniquement')}
          <div className="list-row"><span className="strong">Total</span><span className="mono strong">{money(T.ipres + T.css)}</span></div>
          <p className="muted small">Ces montants viennent des bulletins de paie du mois (RH → Paie). Après un changement, cliquez « Recalculer les cotisations » dans la paie. Vérifiez les dates limites de déclaration auprès de l'IPRES et de la CSS.</p>
        </div>
        <div className="card card-pad">
          <h3>Par employé</h3>
          {!data.rows.length && <div className="empty">Aucun bulletin pour ce mois : générez-les dans RH → Paie.</div>}
          {data.rows.map((r) => (
            <div key={r.id} className="list-row">
              <div><span className="strong">{r.name}</span>{r.is_cadre && <span className="badge blue">Cadre</span>}{!r.declared && <span className="badge gray">Non déclaré</span>}
                <div className="muted small">Brut {money(Number(r.base) + Number(r.bonus))}{r.ipres_number ? ` · IPRES ${r.ipres_number}` : ''}</div></div>
              <div className="mono small" style={{ textAlign: 'right' }}>Salarié {money(r.social_employee)}<br />Employeur {money(r.social_employer)}</div>
            </div>
          ))}
        </div>
      </div>
      {pay && <ActionModal title={`Versement ${pay.organism === 'ipres' ? 'IPRES' : 'CSS'} — ${period}`} initial={{ date: today(), amount: pay.amount }}
        fields={[{ k: 'amount', l: 'Montant versé', t: 'number', req: true }, { k: 'account_id', l: 'Payé depuis', t: 'ref', ref: 'accounts', req: true }, { k: 'date', l: 'Date', t: 'date' }, { k: 'reference', l: 'Référence (quittance, reçu…)' }]}
        onSubmit={(d) => op('social_pay', { ...d, period, organism: pay.organism })} onClose={(ok) => { setPay(null); if (ok) reload(); }} />}
      {editRates && <ActionModal title="Taux et plafonds des cotisations" initial={editRates} wide
        fields={SOCIAL_FIELDS.map(([k, l]) => ({ k, l, t: 'number' }))}
        onSubmit={(d) => op('formalisation_save', { social_rates: d })} onClose={(ok) => { setEditRates(null); if (ok) { reloadF(); toast('Pensez à recalculer les cotisations des bulletins non payés'); } }}>
        <div className="note" style={{ marginBottom: 10 }}>Valeurs proposées : barèmes connus au 1er janvier 2026. Le taux accidents du travail dépend de votre activité (1 %, 3 % ou 5 %) : prenez celui indiqué par la CSS.</div>
      </ActionModal>}
    </div>
  );
}

const RECUR = [['none', 'Une seule fois'], ['monthly', 'Chaque mois'], ['quarterly', 'Chaque trimestre'], ['yearly', 'Chaque année']];
export const dueText = (d) => (d < 0 ? `en retard de ${-d} j` : d === 0 ? "aujourd'hui" : `dans ${d} j`);

function Echeances({ company }) {
  const [k, setK] = useState(0);
  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="note">Notez ici vos dates à ne pas rater : déclarations fiscales, déclarations IPRES / CSS, renouvellement du bail, de l'assurance, de la patente,
        d'une autorisation… Vous les saisissez vous-même selon votre situation. Le tableau de bord vous prévient quelques jours avant, et « Fait » passe à la prochaine date si elle se répète.</div>
      <CrudTable key={k} entity="reminders" title="Échéance" newLabel="Nouvelle échéance" csvName="echeances"
        defaults={{ recurrence: 'monthly', notify_days: 7, active: true }}
        columns={[
          { k: 'label', l: 'Échéance', fmt: (r) => <><span className="strong">{r.label}</span>{!r.active && <span className="muted small"> (terminée)</span>}</>, csv: (r) => r.label },
          { k: 'due_date', l: 'Date', t: 'date' },
          { k: 'days_left', l: 'Quand', fmt: (r) => r.active ? <span className={`badge ${r.days_left < 0 ? 'red' : r.days_left <= r.notify_days ? 'amber' : 'gray'}`}>{dueText(Number(r.days_left))}</span> : '—', csv: (r) => r.days_left },
          { k: 'recurrence', l: 'Répétition', fmt: (r) => RECUR.find((x) => x[0] === r.recurrence)?.[1] || r.recurrence, csv: (r) => r.recurrence },
          { k: 'last_done', l: 'Dernière fois faite', t: 'date' },
        ]}
        fields={[
          { k: 'label', l: 'Échéance', req: true, full: true, ph: 'Ex. : déclaration mensuelle des impôts, cotisations IPRES, renouvellement du bail…' },
          { k: 'due_date', l: 'Prochaine date', t: 'date', req: true },
          { k: 'recurrence', l: 'Se répète', t: 'select', opts: RECUR, req: true },
          { k: 'notify_days', l: 'Prévenir combien de jours avant', t: 'number' },
          { k: 'notes', l: 'Notes (où, comment, montant habituel…)', t: 'textarea', full: true },
          { k: 'active', l: 'Active', t: 'bool' },
        ]}
        rowActions={(r) => r.active && <>
          <button className="btn sm accent" onClick={() => run(() => op('reminder_done', { id: r.id }), r.recurrence === 'none' ? 'Échéance terminée' : 'Fait : prochaine date enregistrée').then(() => setK((x) => x + 1))}>Fait</button>
          <a className="btn sm ghost" target="_blank" rel="noreferrer" href={waLink(company?.phone, `Rappel ${company?.name || ''} : ${r.label} — à faire avant le ${date(r.due_date)}.`)}>WhatsApp</a>
        </>}
        empty="Aucune échéance. Ajoutez vos dates importantes."
      />
    </div>
  );
}

function Members({ company }) {
  const [add, setAdd] = useState(null);
  const [k, setK] = useState(0);
  const kinds = [['cotisation', 'Cotisation'], ['apport', 'Apport'], ['part_sociale', 'Part sociale']];
  return (
    <div className="grid" style={{ gap: 14 }}>
      {company?.legal_form !== 'gie' && <div className="note">Cet onglet sert aux GIE, coopératives et groupements (par exemple un groupement de femmes transformatrices) : la liste des membres, leur rôle et leurs cotisations.</div>}
      <CrudTable key={'m' + k} entity="gie_members" title="Membre" newLabel="Nouveau membre" csvName="membres"
        columns={[
          { k: 'name', l: 'Nom', fmt: (r) => <><span className="strong">{r.name}</span>{!r.active && <span className="muted small"> (inactif)</span>}</>, csv: (r) => r.name },
          { k: 'role', l: 'Rôle' }, { k: 'phone', l: 'Téléphone' }, { k: 'joined_at', l: 'Membre depuis', t: 'date' },
          { k: 'monthly_fee', l: 'Cotisation mensuelle', t: 'money', money: true }, { k: 'paid_total', l: 'Total versé', t: 'money', money: true }, { k: 'last_paid', l: 'Dernier versement', t: 'date' },
        ]}
        sums={['paid_total']} defaults={{ active: true, joined_at: today() }}
        fields={[
          { k: 'name', l: 'Nom complet', req: true }, { k: 'phone', l: 'Téléphone' },
          { k: 'role', l: 'Rôle', t: 'select', opts: ['Présidente / Président', 'Vice-présidente / Vice-président', 'Secrétaire', 'Trésorière / Trésorier', 'Commissaire aux comptes', 'Membre'].map((x) => [x, x]) },
          { k: 'joined_at', l: 'Membre depuis', t: 'date' }, { k: 'monthly_fee', l: 'Cotisation mensuelle prévue', t: 'number' },
          { k: 'notes', l: 'Notes', t: 'textarea', full: true }, { k: 'active', l: 'Membre actif', t: 'bool' },
        ]}
        rowActions={(r) => r.active && <button className="btn sm accent" onClick={() => setAdd(r)}>Encaisser</button>}
      />
      <h3 style={{ margin: '6px 0 0' }}>Cotisations et apports reçus</h3>
      <CrudTable key={'c' + k} entity="member_contributions" title="Cotisation" canCreate={false} canEdit={() => false} canDelete={() => false} csvName="cotisations-membres" dateRange
        initialRange={{ from: today().slice(0, 4) + '-01-01', to: today() }}
        filters={[{ k: 'member_id', l: 'Membre', ref: 'gie_members' }, { k: 'kind', l: 'Type', opts: kinds }]}
        columns={[
          { k: 'date', l: 'Date', t: 'date' }, { k: 'member_name', l: 'Membre', fmt: (r) => <span className="strong">{r.member_name}</span>, csv: (r) => r.member_name },
          { k: 'kind', l: 'Type', fmt: (r) => kinds.find((x) => x[0] === r.kind)?.[1] || r.kind, csv: (r) => r.kind }, { k: 'period', l: 'Mois' },
          { k: 'amount', l: 'Montant', t: 'money', money: true }, { k: 'account_name', l: 'Compte' }, { k: 'note', l: 'Note' },
        ]}
        sums={['amount']}
        rowActions={(r) => <button className="btn sm ghost" onClick={() => confirmDo(`Annuler la cotisation de ${r.member_name} (${money(r.amount)}) ? L’entrée d’argent sera supprimée.`) && run(() => op('member_contribution_cancel', { id: r.id }), 'Cotisation annulée').then(() => setK((x) => x + 1))}>Annuler</button>}
        empty="Aucune cotisation sur la période."
      />
      {add && <ActionModal title={`Encaisser — ${add.name}`} initial={{ date: today(), kind: 'cotisation', period: today().slice(0, 7), amount: add.monthly_fee || '' }}
        fields={[
          { k: 'kind', l: 'Type', t: 'select', opts: kinds, req: true }, { k: 'amount', l: 'Montant', t: 'number', req: true },
          { k: 'period', l: 'Mois concerné', t: 'month', show: (d) => d.kind === 'cotisation' }, { k: 'account_id', l: 'Reçu sur', t: 'ref', ref: 'accounts', req: true },
          { k: 'date', l: 'Date', t: 'date' }, { k: 'note', l: 'Note', full: true },
        ]}
        onSubmit={(d) => op('member_contribution_add', { ...d, member_id: add.id })} onClose={(ok) => { setAdd(null); if (ok) setK((x) => x + 1); }} />}
    </div>
  );
}

function Bilan() {
  const [m, setM] = useState(today().slice(0, 7));
  const [y, setY] = useState(today().slice(0, 4));
  const open = (from, to, title) => window.open(`/bilan?from=${from}&to=${to}&title=${encodeURIComponent(title)}`, '_blank');
  const lastDay = (ym) => { const [a, b] = ym.split('-').map(Number); return new Date(Date.UTC(a, b, 0)).toISOString().slice(0, 10); };
  return (
    <div className="card card-pad" style={{ maxWidth: 720 }}>
      <h3>Bilan d'activité à présenter</h3>
      <p className="muted">Un document propre, avec votre logo, NINEA et RCCM : chiffre d'affaires, charges, résultat, trésorerie, stock, créances et dettes.
        Imprimez-le ou enregistrez-le en PDF pour une banque, une institution de microfinance, un programme de financement ou un appel d'offres.</p>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
        <input type="month" className="input" value={m} onChange={(e) => setM(e.target.value)} />
        <button className="btn primary" onClick={() => open(m + '-01', lastDay(m), 'Bilan mensuel')}>Bilan du mois</button>
      </div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
        <input type="number" className="input" style={{ width: 110 }} value={y} onChange={(e) => setY(e.target.value)} />
        <button className="btn" onClick={() => open(y + '-01-01', y === today().slice(0, 4) ? today() : y + '-12-31', 'Bilan annuel')}>Bilan de l'année</button>
      </div>
      <p className="muted small" style={{ marginTop: 12 }}>Les chiffres sont ceux que vous avez saisis dans le logiciel. Ce document n'est pas un bilan comptable certifié : pour un dossier de crédit important, faites-le valider par un comptable.</p>
    </div>
  );
}
