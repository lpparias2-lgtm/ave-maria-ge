CREATE TABLE demandes (
  id TEXT PRIMARY KEY NOT NULL,
  created_at INTEGER NOT NULL,
  noms TEXT NOT NULL,
  email TEXT NOT NULL,
  date_mariage TEXT NOT NULL,
  lieu TEXT NOT NULL,
  celebration TEXT NOT NULL,
  formation TEXT NOT NULL,
  budget TEXT NOT NULL,
  message TEXT NOT NULL,
  statut TEXT NOT NULL DEFAULT 'Nouvelle',
  notes TEXT NOT NULL DEFAULT '',
  revision INTEGER NOT NULL DEFAULT 0
);
