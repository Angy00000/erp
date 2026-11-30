import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { api, report, money, date, setCurrency, today } from '../lib/client';
import { legalLabel } from '../lib/formalisation';

// Bilan d'activité imprimable (mois ou année) pour une banque, un financeur ou un appel d'offres
const S = {
  page: { maxWidth: 820, margin: '0 auto', padding: '36px 40px', background: '#fff', minHeight: '100vh', fontSize: 13, color: '#17221d' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '3px solid #0f3d2e', paddingBottom: 16, marginBottom: 22, gap: 16 },
  h: { fontSize: 22, fontWeight: 800, color: '#0f3d2e' },
  sec: { fontSize: 13, fontWeight: 800, textTransform: 'uppercase', color: '#0f3d2e', margin: '22px 0 6px', letterSpacing: 0.4 },
  row: { display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #eee' },
  th: { textAlign: 'left', padding: '7px 6px', borderBottom: '2px solid #17221d', fontSize: 11, textTransform: 'uppercase' },
  td: { padding: '7px 6px', borderBottom: '1px solid #eee' },
  r: { textAlign: 'right', whiteSpace: 'nowrap' },
  box: { border: '1px solid #e4e2d9', borderRadius: 8, padding: 12, flex: 1, minWidth: 150 },
};

export default function Bilan() {
  const router = useRouter();
  const { from, to, title } = router.query;
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  useEffect(() => {
    if (!from || !to) return;
    (async () => {
      try {
        const me = await api('auth/me');
        setCurrency(me.company?.currency);
        const [pnl, cash, bal, stock] = await Promise.all([
          report('pnl', { from, to }), report('cash', { from, to }),
          report('balances').catch(() => null), report('stock').catch(() => null),
        ]);
        setData({ c: me.company, user: me.user, pnl, cash, bal, stock });
      } catch (e) { setErr(e.message); }
    })();
  }, [from, to]);
  if (err) return <div style={S.page}>Impossible de préparer le bilan : {err}</div>;
  if (!data) return <div style={S.page}>Préparation du bilan…</div>;
  const { c, pnl: p, cash, bal, stock } = data;
  const L = ({ l, v, b, indent }) => <div style={{ ...S.row, paddingLeft: indent ? 16 : 0, fontWeight: b ? 800 : 400 }}><span>{l}</span><span style={S.r}>{money(v)}</span></div>;
  const cashClose = cash.accounts.reduce((a, x) => a + Number(x.closing || 0), 0);
  const cashIn = cash.accounts.reduce((a, x) => a + Number(x.inflow || 0), 0);
  const cashOut = cash.accounts.reduce((a, x) => a + Number(x.outflow || 0), 0);
  const recv = (bal?.customers || []).reduce((a, x) => a + Number(x.due || 0), 0);
  const pay = (bal?.suppliers || []).reduce((a, x) => a + Number(x.due || 0), 0);
  const stockVal = (stock?.items || []).reduce((a, x) => a + Number(x.value || 0), 0);
  const margin = Number(p.revenue) ? (Number(p.gross) / Number(p.revenue)) * 100 : 0;

  return (
    <div style={S.page}>
      <div className="no-print" style={{ textAlign: 'right', marginBottom: 16 }}><button className="btn primary" onClick={() => window.print()}>Imprimer / enregistrer en PDF</button></div>
      <div style={S.head}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          {c.logo && <img src={c.logo} alt="" style={{ width: 72, height: 72, objectFit: 'contain' }} />}
          <div>
            <div style={S.h}>{c.name}</div>
            <div style={{ color: '#4b5a52', marginTop: 4, lineHeight: 1.5 }}>
              {c.legal_form && c.legal_form !== 'informel' && <div>{legalLabel(c.legal_form)}{c.sector ? ` · ${c.sector}` : ''}</div>}
              {(!c.legal_form || c.legal_form === 'informel') && c.sector && <div>{c.sector}</div>}
              {[c.address, c.city].filter(Boolean).length > 0 && <div>{[c.address, c.city].filter(Boolean).join(', ')}</div>}
              {(c.phone || c.email) && <div>{[c.phone, c.email].filter(Boolean).join(' · ')}</div>}
              {(c.ninea || c.rccm) && <div>{[c.ninea && `NINEA ${c.ninea}`, c.rccm && `RCCM ${c.rccm}`].filter(Boolean).join(' · ')}</div>}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 20, fontWeight: 800, textTransform: 'uppercase' }}>{title || 'Bilan d’activité'}</div>
          <div style={{ marginTop: 6 }}>Du {date(from)} au {date(to)}</div>
          <div style={{ color: '#85918a', marginTop: 2 }}>Édité le {date(today())}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <div style={S.box}><div style={{ fontSize: 11, color: '#85918a', fontWeight: 700 }}>CHIFFRE D'AFFAIRES</div><div style={{ fontSize: 18, fontWeight: 800 }}>{money(p.revenue)}</div></div>
        <div style={S.box}><div style={{ fontSize: 11, color: '#85918a', fontWeight: 700 }}>RÉSULTAT</div><div style={{ fontSize: 18, fontWeight: 800, color: p.net < 0 ? '#b42318' : '#0f3d2e' }}>{money(p.net)}</div></div>
        <div style={S.box}><div style={{ fontSize: 11, color: '#85918a', fontWeight: 700 }}>TRÉSORERIE EN FIN DE PÉRIODE</div><div style={{ fontSize: 18, fontWeight: 800 }}>{money(cashClose)}</div></div>
      </div>

      <div style={S.sec}>1. Compte de résultat</div>
      <L l={`Chiffre d'affaires (${p.invoices} facture${Number(p.invoices) > 1 ? 's' : ''})`} v={p.revenue} b />
      <L l="Coût des produits vendus" v={-p.cogs} indent />
      <L l={`Marge brute (${margin.toFixed(1)} %)`} v={p.gross} b />
      {p.expenses.map((e) => <L key={e.category} l={e.category} v={-e.total} indent />)}
      <L l="Salaires payés" v={-p.salaries} indent />
      {Number(p.social) > 0 && <L l="Cotisations sociales (IPRES, CSS)" v={-p.social} indent />}
      {Number(p.losses) > 0 && <L l="Pertes de stock (casse, péremption)" v={-p.losses} indent />}
      <L l={p.net >= 0 ? 'RÉSULTAT : BÉNÉFICE' : 'RÉSULTAT : PERTE'} v={p.net} b />

      <div style={S.sec}>2. Trésorerie</div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead><tr><th style={S.th}>Compte</th><th style={{ ...S.th, ...S.r }}>Début</th><th style={{ ...S.th, ...S.r }}>Entrées</th><th style={{ ...S.th, ...S.r }}>Sorties</th><th style={{ ...S.th, ...S.r }}>Fin</th></tr></thead>
        <tbody>
          {cash.accounts.map((a) => <tr key={a.id}><td style={S.td}>{a.name}</td><td style={{ ...S.td, ...S.r }}>{money(a.opening)}</td><td style={{ ...S.td, ...S.r }}>{money(a.inflow)}</td><td style={{ ...S.td, ...S.r }}>{money(a.outflow)}</td><td style={{ ...S.td, ...S.r }}>{money(a.closing)}</td></tr>)}
          <tr style={{ fontWeight: 800 }}><td style={S.td}>Total</td><td style={S.td} /><td style={{ ...S.td, ...S.r }}>{money(cashIn)}</td><td style={{ ...S.td, ...S.r }}>{money(cashOut)}</td><td style={{ ...S.td, ...S.r }}>{money(cashClose)}</td></tr>
        </tbody>
      </table>

      <div style={S.sec}>3. Situation à ce jour</div>
      {stock && <L l="Valeur du stock (au coût)" v={stockVal} />}
      {bal && <L l={`Ce que les clients doivent (${bal.customers.length} client${bal.customers.length > 1 ? 's' : ''})`} v={recv} />}
      {bal && <L l={`Ce que l'entreprise doit aux fournisseurs (${bal.suppliers.length})`} v={-pay} />}
      <L l="Trésorerie disponible" v={cashClose} />
      <L l="Avoir net estimé (trésorerie + stock + créances − dettes)" v={cashClose + stockVal + recv - pay} b />

      <p style={{ color: '#85918a', fontSize: 11, marginTop: 22, lineHeight: 1.5 }}>
        Document établi à partir des opérations enregistrées dans le logiciel de gestion de l'entreprise. Il ne remplace pas des états financiers certifiés par un expert-comptable.
        Le stock, les créances et les dettes sont donnés à la date d'édition.
      </p>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40 }}>
        <div>Fait à {c.city || '…………'}, le {date(today())}</div>
        <div style={{ textAlign: 'center' }}>Le responsable<br /><br /><br />………………………………</div>
      </div>
    </div>
  );
}
