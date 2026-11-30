-- N° d'autorisation FRA (fabrication et mise en vente de produits alimentaires). Facultatif : imprimé sur les étiquettes s'il est renseigné.
ALTER TABLE companies ADD COLUMN IF NOT EXISTS fra_number text;
