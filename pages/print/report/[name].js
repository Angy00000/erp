import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { api, report, money, num, date, setCurrency, LABELS } from '../../../lib/client';
import { legalLabel } from '../../../lib/formalisation';
import { waLink } from '../../../components/Chrome';

const S = {
  page: { maxWidth: 820, margin: '0 auto', padding: '36px 40px', background: '#fff', minHeight: '100vh', fontSize: 13, color: '#17221d' },
  head: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '3px solid #0f3d2e', paddingBottom: 16, marginBottom: 24, gap: 16 },
  h: { fontSize: 22, fontWeight: 800, color: '#0f3d2e' },
  th: { textAlign: 'left', padding: '9px 8px', borderBottom: '2px solid #17221d', fontSize: 11, textTransform: 'uppercase', letterSpacing: '.03em' },
  td: { padding: '9px 8px', borderBottom: '1px solid #eee' },
  r: { textAlign: 'right' },
  card: { border: '1px solid #e4e2d9', borderRadius: 12, padding: '14px 16px' },
  bd: { border: '1px solid #333', padding: '9px 8px', textAlign: 'left', fontSize: 12.5 },
  k: { fontSize: 11.5, color: '#85918a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.03em' },
  v: { fontSize: 22, fontWeight: 800, marginTop: 6 },
  s: { fontSize: 12, color: '#85918a', marginTop: 4 },
};

const MOIS = ['', 'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const moisLabel = (ym) => { const p = String(ym || '').split('-'); return (MOIS[+p[1]] || p[1]) + ' ' + p[0]; };

const TITLES = { summary: 'Résumé du mois', prod_monthly: 'Bilan de production par mois', stock: 'État du stock', production: 'État de production', gie_canevas: 'Suivi des productions et ventes' };

export default function PrintReport() {
  const router = useRouter();
  const { name, from, to } = router.query;
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    if (!name) return;
    (async () => {
      try {
        const me = await api('auth/me');
        setCurrency(me.company?.currency);
        const data = await report(name, { from, to });
        setState({ loading: false, company: me.company, data });
      } catch (e) { setState({ loading: false, error: e.message }); }
    })();
  }, [name, from, to]);

  if (state.loading) return <div style={S.page}>Chargement…</div>;
  if (state.error) return <div style={S.page}>{state.error}</div>;
  const c = state.company || {};
  const d = state.data || {};
  const Header = () => (
    <div style={S.head}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
        {c.logo && <img src={c.logo} alt="" style={{ width: 70, height: 70, objectFit: 'contain' }} />}
        <div>
          <div style={S.h}>{c.name}</div>
          {c.slogan && <div style={{ fontStyle: 'italic', color: '#4b5a52' }}>{c.slogan}</div>}
          <div style={{ color: '#4b5a52', marginTop: 4, lineHeight: 1.5 }}>
            {c.sector && <div>{c.sector}</div>}{c.address && <div>{c.address}</div>}
            {(c.phone || c.email) && <div>{[c.phone, c.email].filter(Boolean).join(' · ')}</div>}
            {(c.ninea || c.rccm) && <div>{[c.ninea && 'NINEA ' + c.ninea, c.rccm && 'RCCM ' + c.rccm].filter(Boolean).join(' · ')}</div>}
            {c.legal_form && c.legal_form !== 'informel' && <div>{legalLabel(c.legal_form)}</div>}
          </div>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontSize: 18, fontWeight: 800, textTransform: 'uppercase' }}>{TITLES[name] || 'Rapport'}</div>
        {(d.from || d.to) && <div style={{ marginTop: 4 }}>{date(d.from)} au {date(d.to)}</div>}
        <div style={{ color: '#85918a', fontSize: 11, marginTop: 2 }}>Édité le {date(new Date().toISOString().slice(0, 10))}</div>
      </div>
    </div>
  );
  let waText = '';
  if (name === 'summary') {
    const g = Number(d.profit) || 0;
    waText = `${c.name} — Résumé du ${date(d.from)} au ${date(d.to)}\n`
      + `Produit : ${num(Math.round(d.produced))}${d.liters > 0 ? ` (${num(Math.round(d.liters * 10) / 10)} L)` : ''}\n`
      + `Vendu : ${money(d.revenue)}\nDépensé : ${money(d.spent)}\n${g >= 0 ? 'Gagné' : 'Perdu'} : ${money(Math.abs(g))}\n`
      + `Valeur du stock : ${money(d.stock)}\nEn caisse : ${money(d.cash)}\nOn vous doit : ${money(d.receivable)}`;
  } else if (name === 'prod_monthly') {
    const ms = d.months || [];
    const T = ms.reduce((a, m) => ({ count: a.count + m.count, cost: a.cost + m.cost, revenue: a.revenue + m.revenue, profit: a.profit + m.profit }), { count: 0, cost: 0, revenue: 0, profit: 0 });
    waText = `${c.name} — Bilan de production du ${date(d.from)} au ${date(d.to)}\nProductions : ${num(T.count)}\nArgent utilisé : ${money(T.cost)}\nVentes : ${money(T.revenue)}\nBénéfice : ${money(T.profit)}`;
  } else if (name === 'stock') {
    const items = (d.items || []).filter((i) => i.type !== 'service');
    const total = items.reduce((s, i) => s + (Number(i.value) || 0), 0);
    waText = `${c.name} — État du stock au ${date(new Date().toISOString().slice(0, 10))}\nValeur totale : ${money(total)} (${items.length} article(s))`;
  } else if (name === 'production') {
    const orders = d.orders || [];
    const tc = orders.reduce((s, o) => s + (Number(o.total_cost) || 0), 0);
    waText = `${c.name} — État de production du ${date(d.from)} au ${date(d.to)}\n${orders.length} production(s) · coût total ${money(tc)}`;
  } else if (name === 'gie_canevas') {
    const b = d.bilan || {};
    waText = `${c.name} — Suivi des productions et ventes\nPériode : ${date(d.from)} au ${date(d.to)}\nVentes : ${money(b.ventes)}\nDépenses : ${money(b.depenses)}\nSalaire : ${money(b.salaire)}\nBénéfices : ${money(b.benefices)}`;
  }
  const fileName = `${(TITLES[name] || 'document')} ${c.name || ''}`.replace(/[^\w .\-]+/g, '_').trim() + '.pdf';
  const buildPdf = async () => {
    const el = document.getElementById('docroot');
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
    const canvas = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false, ignoreElements: (x) => x.classList && x.classList.contains('no-print') });
    const W = 210, H = 297;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    const fullH = canvas.width * H / W; // hauteur d'une page A4 en pixels de la capture
    if (canvas.height <= fullH + 2) {
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, canvas.height * W / canvas.width);
    } else {
      let y = 0, first = true;
      while (y < canvas.height - 2) {
        const h = Math.min(fullH, canvas.height - y);
        const part = document.createElement('canvas'); part.width = canvas.width; part.height = h;
        const ctx = part.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, part.width, h);
        ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        if (!first) pdf.addPage();
        first = false;
        pdf.addImage(part.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, h * W / canvas.width);
        y += h;
      }
    }
    return new File([pdf.output('blob')], fileName, { type: 'application/pdf' });
  };
  const onShare = async () => {
    let canFiles = false;
    try { canFiles = !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 't.pdf', { type: 'application/pdf' })] }); } catch { canFiles = false; }
    if (canFiles) {
      try {
        const file = await buildPdf();
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: waText }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    window.open(waLink(null, waText), '_blank');
  };
  const Tools = () => (
    <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
      {waText && <button className="btn" onClick={onShare}>Partager sur WhatsApp</button>}
      <button className="btn primary" onClick={() => window.print()}>Imprimer / enregistrer en PDF</button>
    </div>
  );
  const Box = ({ k, v, s }) => <div style={S.card}><div style={S.k}>{k}</div><div style={S.v}>{v}</div>{s && <div style={S.s}>{s}</div>}</div>;

  if (name === 'summary') {
    const gagne = Number(d.profit) || 0;
    return (
      <div style={S.page} id="docroot">
        <Tools />
        <Header />
        <p style={{ fontSize: 16, marginTop: 0 }}>{gagne >= 0
          ? <>Sur cette période, le GIE a vendu pour <b>{money(d.revenue)}</b> et <b style={{ color: '#0f8a4f' }}>gagné {money(gagne)}</b>.</>
          : <>Sur cette période, le GIE a vendu pour <b>{money(d.revenue)}</b> et <b style={{ color: '#d6342b' }}>perdu {money(-gagne)}</b>.</>}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 16 }}>
          <Box k="Produit" v={num(Math.round(d.produced))} s={d.liters > 0 ? `${num(Math.round(d.liters * 10) / 10)} litres · ${num(d.orders)} production(s)` : `${num(d.orders)} production(s)`} />
          <Box k="Vendu" v={money(d.revenue)} s="Argent entré par les ventes" />
          <Box k="Dépensé" v={money(d.spent)} s="Matières, dépenses et salaires" />
          <Box k="Gagné (bénéfice)" v={money(gagne)} s={gagne >= 0 ? 'Après les dépenses' : 'Les dépenses ont dépassé les ventes'} />
          <Box k="Valeur du stock aujourd'hui" v={money(d.stock)} s="Matières, emballages, produits finis" />
          <Box k="Argent en caisse" v={money(d.cash)} s="Tous les comptes" />
          <Box k="On vous doit (clients)" v={money(d.receivable)} s="Pas encore payé" />
          <Box k="Vous devez (fournisseurs)" v={money(d.payable)} s="À payer" />
        </div>
        <p style={{ color: '#85918a', fontSize: 11.5, marginTop: 18 }}>« Dépensé » = matières utilisées + dépenses + salaires payés. « Gagné » = vendu − dépensé.</p>
      </div>
    );
  }

  if (name === 'prod_monthly') {
    const months = d.months || [];
    const anyL = months.some((m) => m.liters > 0);
    const T = months.reduce((a, m) => ({ count: a.count + m.count, produced_qty: a.produced_qty + m.produced_qty, liters: a.liters + m.liters, material_cost: a.material_cost + m.material_cost, expenses: a.expenses + m.expenses, cost: a.cost + m.cost, revenue: a.revenue + m.revenue, profit: a.profit + m.profit }), { count: 0, produced_qty: 0, liters: 0, material_cost: 0, expenses: 0, cost: 0, revenue: 0, profit: 0 });
    return (
      <div style={S.page} id="docroot">
        <Tools />
        <Header />
        {!months.length ? <div style={{ padding: 30, textAlign: 'center', color: '#85918a' }}>Aucune production terminée sur cette période.</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={S.th}>Mois</th><th style={{ ...S.th, ...S.r }}>Productions</th><th style={{ ...S.th, ...S.r }}>Quantité</th>{anyL && <th style={{ ...S.th, ...S.r }}>Litres</th>}
              <th style={{ ...S.th, ...S.r }}>Matières</th><th style={{ ...S.th, ...S.r }}>Dépenses</th><th style={{ ...S.th, ...S.r }}>Coût total</th><th style={{ ...S.th, ...S.r }}>Ventes</th><th style={{ ...S.th, ...S.r }}>Bénéfice</th><th style={{ ...S.th, ...S.r }}>Rentab.</th>
            </tr></thead>
            <tbody>{months.map((m) => (
              <tr key={m.month}>
                <td style={S.td}><b>{moisLabel(m.month)}</b></td>
                <td style={{ ...S.td, ...S.r }}>{num(m.count)}</td>
                <td style={{ ...S.td, ...S.r }}>{num(Math.round(m.produced_qty))}</td>
                {anyL && <td style={{ ...S.td, ...S.r }}>{m.liters > 0 ? num(Math.round(m.liters * 10) / 10) : '—'}</td>}
                <td style={{ ...S.td, ...S.r }}>{money(m.material_cost)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(m.expenses)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(m.cost)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(m.revenue)}</td>
                <td style={{ ...S.td, ...S.r, color: m.profit >= 0 ? '#0f8a4f' : '#d6342b', fontWeight: 700 }}>{money(m.profit)}</td>
                <td style={{ ...S.td, ...S.r }}>{m.revenue ? Math.round((m.profit / m.revenue) * 100) + ' %' : '—'}</td>
              </tr>
            ))}</tbody>
            <tfoot><tr style={{ fontWeight: 800 }}>
              <td style={{ ...S.td, borderTop: '2px solid #17221d' }}>Total</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{num(T.count)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{num(Math.round(T.produced_qty))}</td>
              {anyL && <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{T.liters > 0 ? num(Math.round(T.liters * 10) / 10) : ''}</td>}
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(T.material_cost)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(T.expenses)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(T.cost)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(T.revenue)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(T.profit)}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{T.revenue ? Math.round((T.profit / T.revenue) * 100) + ' %' : '—'}</td>
            </tr></tfoot>
          </table>
        )}
      </div>
    );
  }

  if (name === 'stock') {
    const items = (d.items || []).filter((i) => i.type !== 'service');
    const total = items.reduce((s, i) => s + (Number(i.value) || 0), 0);
    return (
      <div style={S.page} id="docroot">
        <Tools />
        <Header />
        {!items.length ? <div style={{ padding: 30, textAlign: 'center', color: '#85918a' }}>Aucun article en stock.</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={S.th}>Code</th><th style={S.th}>Article</th><th style={S.th}>Type</th><th style={{ ...S.th, ...S.r }}>En stock</th><th style={{ ...S.th, ...S.r }}>Coût unit.</th><th style={{ ...S.th, ...S.r }}>Valeur</th>
            </tr></thead>
            <tbody>{items.map((i) => (
              <tr key={i.id}>
                <td style={S.td}>{i.code || ''}</td>
                <td style={S.td}><b>{i.name}</b></td>
                <td style={S.td}>{(LABELS.item_type && LABELS.item_type[i.type]) || i.type}</td>
                <td style={{ ...S.td, ...S.r }}>{num(i.stock)} {i.unit}</td>
                <td style={{ ...S.td, ...S.r }}>{Number(i.cost_price) > 0 ? money(i.cost_price) : '—'}</td>
                <td style={{ ...S.td, ...S.r }}>{money(i.value)}</td>
              </tr>
            ))}</tbody>
            <tfoot><tr style={{ fontWeight: 800 }}>
              <td style={{ ...S.td, borderTop: '2px solid #17221d' }} colSpan={5}>Valeur totale du stock</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(total)}</td>
            </tr></tfoot>
          </table>
        )}
        <p style={{ color: '#85918a', fontSize: 11.5, marginTop: 16 }}>Valeur au coût moyen pondéré des lots en stock, au {date(new Date().toISOString().slice(0, 10))}.</p>
      </div>
    );
  }

  if (name === 'production') {
    const orders = d.orders || [];
    const sum = (k) => orders.reduce((s, o) => s + (Number(o[k]) || 0), 0);
    return (
      <div style={S.page} id="docroot">
        <Tools />
        <Header />
        {!orders.length ? <div style={{ padding: 30, textAlign: 'center', color: '#85918a' }}>Aucune production terminée sur cette période.</div> : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr>
              <th style={S.th}>Date</th><th style={S.th}>N°</th><th style={S.th}>Produit</th><th style={S.th}>Lot</th><th style={{ ...S.th, ...S.r }}>Produit</th><th style={{ ...S.th, ...S.r }}>Rebut</th><th style={{ ...S.th, ...S.r }}>Matières</th><th style={{ ...S.th, ...S.r }}>M.O.</th><th style={{ ...S.th, ...S.r }}>Frais</th><th style={{ ...S.th, ...S.r }}>Coût total</th><th style={{ ...S.th, ...S.r }}>Coût unit.</th>
            </tr></thead>
            <tbody>{orders.map((o, i) => (
              <tr key={i}>
                <td style={S.td}>{date(o.date)}</td>
                <td style={S.td}>{o.number}</td>
                <td style={S.td}><b>{o.product}</b></td>
                <td style={S.td}>{o.lot_number || ''}</td>
                <td style={{ ...S.td, ...S.r }}>{num(o.produced_qty)} {o.unit}</td>
                <td style={{ ...S.td, ...S.r }}>{num(o.rejected_qty)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(o.material_cost)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(o.labor_cost)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(o.overhead_cost)}</td>
                <td style={{ ...S.td, ...S.r, fontWeight: 700 }}>{money(o.total_cost)}</td>
                <td style={{ ...S.td, ...S.r }}>{money(o.unit_cost)}</td>
              </tr>
            ))}</tbody>
            <tfoot><tr style={{ fontWeight: 800 }}>
              <td style={{ ...S.td, borderTop: '2px solid #17221d' }} colSpan={6}>Total ({orders.length} production(s))</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(sum('material_cost'))}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(sum('labor_cost'))}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(sum('overhead_cost'))}</td>
              <td style={{ ...S.td, ...S.r, borderTop: '2px solid #17221d' }}>{money(sum('total_cost'))}</td>
              <td style={{ ...S.td, borderTop: '2px solid #17221d' }} />
            </tr></tfoot>
          </table>
        )}
      </div>
    );
  }

  if (name === 'gie_canevas') {
    const products = d.products || [];
    const t = d.total || {};
    const b = d.bilan || {};
    const rows = [...products];
    while (rows.length < 5) rows.push(null);
    const bdh = { ...S.bd, fontWeight: 700 };
    return (
      <div style={S.page} id="docroot">
        <Tools />
        {c.logo && <div style={{ textAlign: 'center', marginBottom: 6 }}><img src={c.logo} alt="" style={{ height: 58, objectFit: 'contain' }} /></div>}
        <div style={{ marginBottom: 14, lineHeight: 1.7 }}>
          <div><b>Nom du GIE :</b> {c.name}</div>
          <div><b>Nom de la présidente :</b> {c.contact_name || ''}</div>
          <div><b>Contact :</b> {c.phone || ''}</div>
          <div><b>Période de suivi :</b> {date(d.from)} au {date(d.to)}</div>
        </div>
        <h3 style={{ textAlign: 'center', textDecoration: 'underline', margin: '10px 0' }}>Tableau de suivi des productions et ventes</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={bdh}>Produits</th><th style={{ ...bdh, ...S.r }}>Quantité produite</th><th style={{ ...bdh, ...S.r }}>Coût de la production</th><th style={{ ...bdh, ...S.r }}>Ventes totales</th><th style={{ ...bdh, ...S.r }}>Bénéfices</th>
          </tr></thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={i}>
                <td style={S.bd}>{p ? p.product : ' '}</td>
                <td style={{ ...S.bd, ...S.r }}>{p ? `${num(Math.round(p.produced))} ${p.unit || ''}` : ''}</td>
                <td style={{ ...S.bd, ...S.r }}>{p ? money(p.cost) : ''}</td>
                <td style={{ ...S.bd, ...S.r }}>{p ? money(p.revenue) : ''}</td>
                <td style={{ ...S.bd, ...S.r }}>{p ? money(p.profit) : ''}</td>
              </tr>
            ))}
            <tr style={{ fontWeight: 800 }}>
              <td style={S.bd}>Total</td>
              <td style={{ ...S.bd, ...S.r }}>{num(Math.round(t.produced || 0))}</td>
              <td style={{ ...S.bd, ...S.r }}>{money(t.cost)}</td>
              <td style={{ ...S.bd, ...S.r }}>{money(t.revenue)}</td>
              <td style={{ ...S.bd, ...S.r }}>{money(t.profit)}</td>
            </tr>
          </tbody>
        </table>
        <div style={{ marginTop: 14 }}><b>Observations :</b>
          <div style={{ borderBottom: '1px solid #bbb', height: 20, margin: '10px 0' }} />
          <div style={{ borderBottom: '1px solid #bbb', height: 20, margin: '10px 0' }} />
        </div>
        <h3 style={{ textAlign: 'center', textDecoration: 'underline', margin: '22px 0 12px' }}>BILAN BIMESTRIEL</h3>
        <div style={{ lineHeight: 2, fontSize: 14 }}>
          <div><b>Ventes :</b> {money(b.ventes)}</div>
          <div><b>Dépenses :</b> {money(b.depenses)}</div>
          <div><b>Bénéfices :</b> {money(b.benefices)}</div>
          <div><b>Salaire :</b> {money(b.salaire)}</div>
          <div><b>Amortissement :</b> ……………… FCFA</div>
        </div>
      </div>
    );
  }

  return <div style={S.page}>Rapport inconnu</div>;
}
