-- Esegui questo SQL nel tuo progetto Supabase
-- Vai su: Supabase → SQL Editor → New Query → incolla → Run

CREATE TABLE IF NOT EXISTS piano_pasti (
  chiave TEXT PRIMARY KEY,
  valore TEXT NOT NULL,
  aggiornato TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE piano_pasti ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Accesso pubblico lettura" ON piano_pasti
  FOR SELECT USING (true);

CREATE POLICY "Accesso pubblico scrittura" ON piano_pasti
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Accesso pubblico aggiornamento" ON piano_pasti
  FOR UPDATE USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE piano_pasti;
