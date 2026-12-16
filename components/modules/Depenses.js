import { crud, money, today } from '../../lib/client';
import { useData, Stat } from '../ui';
import CrudTable from '../CrudTable';
import { EXPENSE_CATS } from './Caisse';

// Dépenses générales de l'entreprise, hors production (loyer, électricité, transport, salaires, fournitures…).
// Les dépenses liées à une production précise se saisissent dans la production ; elles ne passent pas par ici.
export default function Depenses() {
  const { data } = useData(() => crud.list('expenses', { from: today().slice(0, 8) + '01', to: today() }), []);
  const rows = (data?.rows || data || []);
  const horsProd = rows.filter((r) => !r.production_number && !r.production_id);
  const totalMois = horsProd.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  return (
    <div>
      <div className="grid g3">
        <Stat accent k="Dépenses du mois (hors production)" v={money(totalMois)} s={`${horsProd.length} dépense(s)`} />
      </div>
      <div className="space" />
      <p className="note" style={{ marginBottom: 14 }}>Ici, les dépenses générales de l'entreprise : loyer, électricité, eau, gaz, transport, salaires, fournitures, entretien… Les dépenses d'une production précise (matières, gaz d'un lot…) se saisissent directement dans la production.</p>
      <CrudTable entity="expenses" title="Dépense" dateRange csvName="depenses-generales" newLabel="Nouvelle dépense"
        filters={[{ k: 'category', l: 'Catégorie', opts: EXPENSE_CATS.map((c) => [c, c]) }, { k: 'account_id', l: 'Compte', ref: 'accounts' }]}
        columns={[{ k: 'date', l: 'Date', t: 'date' }, { k: 'category', l: 'Catégorie' }, { k: 'label', l: 'Libellé', fmt: (r) => <span className="strong">{r.label}</span> }, { k: 'supplier_name', l: 'Fournisseur' }, { k: 'account_name', l: 'Payé via' }, { k: 'amount', l: 'Montant', t: 'money' }]}
        sums={['amount']}
        defaults={() => ({ date: today(), category: 'Divers' })}
        fields={[
          { k: 'label', l: 'Libellé', req: true, full: true }, { k: 'amount', l: 'Montant', t: 'number', req: true },
          { k: 'category', l: 'Catégorie', t: 'select', opts: EXPENSE_CATS.map((c) => [c, c]) }, { k: 'date', l: 'Date', t: 'date', req: true },
          { k: 'account_id', l: 'Payé via (compte)', t: 'ref', ref: 'accounts', help: 'Le compte sera débité automatiquement' },
          { k: 'supplier_id', l: 'Fournisseur', t: 'ref', ref: 'suppliers', quickCreate: { label: 'fournisseur', fields: ['name', 'phone'] } },
          { k: 'reference', l: 'Référence / n° pièce' },
        ]}
      />
    </div>
  );
}
