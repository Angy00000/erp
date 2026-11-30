-- Demandes de démonstration envoyées depuis la page de présentation, suivies dans la console
CREATE TABLE IF NOT EXISTS demo_requests (
  id serial PRIMARY KEY,
  company text NOT NULL,
  contact text,
  phone text NOT NULL,
  email text,
  city text,
  sector text,
  size text,
  message text,
  status text NOT NULL DEFAULT 'nouveau',  -- nouveau | contacte | demo_prevue | gagne | perdu
  note text,
  ip text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz
);
