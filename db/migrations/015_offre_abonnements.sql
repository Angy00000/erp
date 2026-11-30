-- Offre comme Easy School : nature du paiement (achat, maintenance, installation, mensuel, autre) et début de la période couverte
ALTER TABLE subscription_payments ADD COLUMN IF NOT EXISTS type text, ADD COLUMN IF NOT EXISTS period_start date;
