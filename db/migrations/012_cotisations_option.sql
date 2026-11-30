-- Les cotisations IPRES / CSS deviennent une option, désactivée par défaut :
-- tant qu'elle n'est pas activée, rien n'est calculé ni retenu sur les salaires.
ALTER TABLE companies ADD COLUMN IF NOT EXISTS social_enabled boolean NOT NULL DEFAULT false;
