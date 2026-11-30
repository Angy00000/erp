-- Échéances administratives (déclarations, renouvellements…) saisies par l'entreprise, avec rappel avant la date
CREATE TABLE IF NOT EXISTS reminders (
  id serial PRIMARY KEY,
  company_id int NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  label text NOT NULL,
  due_date date NOT NULL,
  recurrence text NOT NULL DEFAULT 'none',   -- none | monthly | quarterly | yearly
  notify_days int NOT NULL DEFAULT 7,
  notes text,
  last_done date,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reminders_company_due ON reminders(company_id, due_date);
