# 🌿 Piano Pasti Famiglia

## ISTRUZIONI PASSO PER PASSO

---

### PASSO 1 — Supabase (database)

1. Vai su https://supabase.com → accedi → apri il tuo progetto
2. Menu a sinistra → **SQL Editor** → **New Query**
3. Copia tutto il contenuto di `SUPABASE_SETUP.sql` → incolla → **Run**
4. Vai su **Project Settings → API** e copia:
   - **Project URL** (es: https://abcdefgh.supabase.co)
   - **anon public key** (inizia con eyJ...)

---

### PASSO 2 — GitHub (carica il codice)

1. Vai su https://github.com → accedi
2. Clicca **+** in alto a destra → **New repository**
3. Nome: `piano-pasti-famiglia` → **Create repository**
4. Clicca **uploading an existing file**
5. Trascina TUTTI i file di questa cartella
6. Clicca **Commit changes**

---

### PASSO 3 — Vercel (pubblica online)

1. Vai su https://vercel.com → accedi
2. **Add New Project** → seleziona `piano-pasti-famiglia`
3. Clicca **Environment Variables** e aggiungi:
   - `REACT_APP_SUPABASE_URL` → il tuo Project URL
   - `REACT_APP_SUPABASE_ANON_KEY` → la tua anon key
4. **Deploy** → in 2 minuti hai il link!

---

### COME CONDIVIDERE

Manda il link Vercel a Cristian.
Entrambi vedete le modifiche in tempo reale. 🌿

### COME GESTIRE I SUGGERIMENTI

Nell'app c'è il tab **✏️ Suggerimenti** dove puoi:
- Aggiungere nuovi suggerimenti per cene, colazioni Zoe, merende Zoe e pasti Noemi
- Modificare quelli esistenti (pulsante ✏️)
- Eliminarli (pulsante 🗑)
Tutte le modifiche si sincronizzano subito per tutta la famiglia.
