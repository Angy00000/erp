-- Formalisation : forme juridique, numéros IPRES / CSS, démarches, taux de cotisations,
-- cotisations sociales sur la paie, membres et cotisations des GIE et groupements.
ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS legal_form text,
  ADD COLUMN IF NOT EXISTS ipres_number text,
  ADD COLUMN IF NOT EXISTS css_number text,
  ADD COLUMN IF NOT EXISTS formalisation jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS social_rates jsonb;

ALTER TABLE employees
  ADD COLUMN IF NOT EXISTS declared boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_cadre boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ipres_number text,
  ADD COLUMN IF NOT EXISTS css_number text;

ALTER TABLE payrolls
  ADD COLUMN IF NOT EXISTS social_employee numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS social_employer numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS social_detail jsonb;

-- Versement des cotisations d'un mois à l'IPRES et à la CSS
CREATE TABLE IF NOT EXISTS social_payments (
  id serial PRIMARY KEY,
  company_id int NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  period text NOT NULL,
  organism text NOT NULL,             -- ipres | css
  amount numeric NOT NULL DEFAULT 0,
  date date NOT NULL DEFAULT current_date,
  account_id int REFERENCES accounts(id),
  reference text,
  user_id int,
  created_at timestamptz DEFAULT now(),
  UNIQUE (company_id, period, organism)
);

-- Membres d'un GIE ou d'un groupement
CREATE TABLE IF NOT EXISTS gie_members (
  id serial PRIMARY KEY,
  company_id int NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text,
  role text,                          -- présidente, trésorière, membre…
  joined_at date,
  monthly_fee numeric NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  notes text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS member_contributions (
  id serial PRIMARY KEY,
  company_id int NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  member_id int NOT NULL REFERENCES gie_members(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT current_date,
  period text,                        -- AAAA-MM pour une cotisation mensuelle
  kind text NOT NULL DEFAULT 'cotisation', -- cotisation | apport | part_sociale
  amount numeric NOT NULL DEFAULT 0,
  account_id int REFERENCES accounts(id),
  note text,
  user_id int,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX IF NOT EXISTS member_contributions_member ON member_contributions(member_id);
