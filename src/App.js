import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "./supabase";

// ── COLORI ───────────────────────────────────────
const S = {
  sage:"#5C7A5C", sageL:"#8BAE8B", cream:"#FAF7F2",
  bark:"#4A3728", barkL:"#7A6255", sun:"#E8A840",
  rose:"#D4647A", sky:"#5B91B4", lilac:"#9B7DB6",
  sand:"#F0E8D8", white:"#FFFFFF",
};
const DAY_COLORS = {
  lun:"#5C7A5C",mar:"#5B91B4",mer:"#9B7DB6",
  gio:"#C8882A",ven:"#C4506A",sab:"#7A6255",dom:"#8BAE8B"
};
const DAYS = [
  {key:"lun",name:"Lunedì"},{key:"mar",name:"Martedì"},
  {key:"mer",name:"Mercoledì"},{key:"gio",name:"Giovedì"},
  {key:"ven",name:"Venerdì"},{key:"sab",name:"Sabato"},{key:"dom",name:"Domenica"}
];
const TABS = [
  {id:"cene",   label:"🍽 Cene"},
  {id:"zoe",    label:"🎒 Zoe"},
  {id:"noemi",  label:"👶 Noemi"},
  {id:"spesa",  label:"🛒 Spesa"},
  {id:"suggerimenti", label:"✏️ Suggerimenti"},
  {id:"note",   label:"📝 Note"},
];

// ── SUGGERIMENTI DEFAULT ─────────────────────────
const DEFAULT_SUGG = {
  cena: [
    "Pasta al forno (tofu+spinaci+zucchine)",
    "Minestrone + cannellini + crostoni",
    "Pasta cavolo cappuccio + carote + pomodori",
    "Risotto mirtilli e funghi + hummus",
    "Gnocchi di verdure + lenticchie rosse",
    "Farro + ceci + pomodorini + basilico",
    "Polenta + ragù di lenticchie rosse",
    "Pasta + tofu affumicato + zucchine",
    "Vellutata zucca + crostini + cannellini",
    "Zuppa farro e fagioli borlotti",
  ],
  zoe_col: [
    "Porridge avena + chia + frutta",
    "Pane integrale + avocado + pomodoro",
    "Yogurt soia + muesli + frutti rossi",
    "Pancake avena + banana",
    "Granola fatta in casa + latte veg",
    "Toast + lievito nutrizionale + pomodoro",
  ],
  zoe_mer: [
    "Carote + hummus",
    "Mela + 10 mandorle",
    "Cracker integrali + hummus",
    "Smoothie verde (spinacino+banana)",
    "Popcorn fatti in casa",
    "Pera al forno + cannella",
    "Zucchine crude + salsa tofu",
  ],
  noemi: [
    "Stelline + verdure morbide a dadini",
    "Vellutata cannellini + carota + pane morbido",
    "Risotto ben cotto + zucchine",
    "Gnocchi piccoli + crema lenticchie rosse",
    "Farro morbido + ceci schiacciati",
    "Porridge avena + banana schiacciata",
    "Semolino + frutta di stagione",
    "Ditalini + sugo pomodoro + tofu sbriciolato",
  ],
};

const SHOP_CATS = {
  "🥦 Verdure":  ["Carote","Zucchine","Spinaci / spinacino","Pomodorini","Insalata","Cavolo cappuccio","Broccolo","Cavolfiore","Zucca","Funghi","Finocchio"],
  "🫘 Legumi":   ["Lenticchie rosse","Ceci secchi","Cannellini secchi","Fagioli borlotti"],
  "🌾 Cereali":  ["Pasta integrale","Pasta piccoli formati","Riso","Farro","Avena","Polenta","Pane integrale"],
  "🥛 Proteine": ["Tofu naturale","Tofu affumicato","Yogurt di soia","Tempeh"],
  "🫙 Dispensa": ["Tahini","Burro di mandorle","Latte vegetale","Olio EVO","Alloro","Lievito nutrizionale"],
  "🍎 Frutta":   ["Banana","Mela","Pera","Frutti rossi","Avocado"],
};

const DEFAULT_NOTES = {
  cristian:"Ammollo legumi 12-24h + cambia acqua 2 volte.\nCottura con alloro e finocchietto.\nLenticchie rosse = le più digeribili.\nFrullare metà porzione → creme/hummus meglio tollerati.\nNon mangiare legumi tardi la sera.\nTofu: nessun problema.",
  zoe:"Iniziare SEMPRE con ciotola di verdure crude.\nPasta integrale o di lenticchie → sazia di più.\nAvena + chia a colazione = sazia fino a pranzo.\nEvitare succhi e snack confezionati vegan.",
  noemi:"Pasta: stelline, ditalini, quadretti – MAI lunga intera.\nLegumi: SEMPRE schiacciare o passare.\nVerdure: ben cotte, morbide sotto le dita.\nNiente sale aggiunto fino ai 12 mesi.",
  batch:"DOMENICA: cuocere 2-3 legumi + farro/riso per la settimana.\nTagliare verdure il weekend → frigo in contenitori.\nCucinare sempre doppia porzione → pranzo Zoe garantito.\nPolenta al sabato: pronta in 20 min.",
};

const DEFAULT_WEEK = {
  lun:{cena:"Minestrone + cannellini + crostoni", pranzo_zoe:"Minestrone in thermos + crostoni"},
  mar:{cena:"Pasta cavolo cappuccio + carote + pomodori + tofu affumicato", pranzo_zoe:"Pasta fredda con verdure"},
  mer:{cena:"Risotto mirtilli e funghi + hummus ceci + spinacino", pranzo_zoe:"Risotto + hummus + spinacino"},
  gio:{cena:"Gnocchi di verdure (cavolfiore/zucca) + lenticchie rosse", pranzo_zoe:"Gnocchi + crema lenticchie"},
  ven:{cena:"Farro + ceci + pomodorini + basilico", pranzo_zoe:"Insalata di farro + pomodorini"},
  sab:{cena:"Pasta + tofu + verdure di stagione", pranzo_zoe:"Pasta avanzata"},
  dom:{cena:"Pasta al forno (tofu + spinaci + zucchine)", pranzo_zoe:"Pasta al forno avanzata"},
};

// ── SUPABASE HELPERS ─────────────────────────────
function weekKey(offset = 0) {
  const d = new Date(); d.setDate(d.getDate() + offset * 7);
  const mon = new Date(d); mon.setDate(d.getDate() - (d.getDay() || 7) + 1);
  return "week_" + mon.toISOString().slice(0, 10);
}

async function dbGet(key) {
  const { data } = await supabase.from("piano_pasti").select("valore").eq("chiave", key).single();
  return data ? JSON.parse(data.valore) : null;
}
async function dbSet(key, value) {
  await supabase.from("piano_pasti").upsert({ chiave: key, valore: JSON.stringify(value), aggiornato: new Date().toISOString() });
}

// ── APP ──────────────────────────────────────────
export default function App() {
  const [tab, setTab]           = useState("cene");
  const [weekOff, setWeekOff]   = useState(0);
  const [ceneData, setCeneData] = useState({});
  const [zoeData,  setZoeData]  = useState({});
  const [noemiData,setNoemiData]= useState({});
  const [shopChk,  setShopChk]  = useState([]);
  const [shopExtra,setShopExtra]= useState({});
  const [newItm,   setNewItm]   = useState({});
  const [notes,    setNotes]    = useState(DEFAULT_NOTES);
  const [sugg,     setSugg]     = useState(DEFAULT_SUGG);
  const [syncing,  setSyncing]  = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [connected,setConnected]= useState(false);
  // per la tab suggerimenti
  const [newSuggText, setNewSuggText] = useState({cena:"",zoe_col:"",zoe_mer:"",noemi:""});
  const [editingIdx,  setEditingIdx]  = useState(null); // {cat, idx}
  const [editingText, setEditingText] = useState("");
  const channelRef = useRef(null);

  const wk  = weekKey(weekOff);
  const wkZ = wk + "_zoe";
  const wkN = wk + "_noemi";

  // ── LOAD ──
  const loadAll = useCallback(async (spin = false) => {
    if (spin) setSyncing(true);
    try {
      const [ce, zo, no, sc, se, nt, sg] = await Promise.all([
        dbGet(wk), dbGet(wkZ), dbGet(wkN),
        dbGet("shop_chk"), dbGet("shop_extra"),
        dbGet("notes"), dbGet("suggerimenti")
      ]);
      if (ce) setCeneData(ce);
      else if (weekOff === 0) { setCeneData(DEFAULT_WEEK); dbSet(wk, DEFAULT_WEEK); }
      else setCeneData({});
      if (zo) setZoeData(zo); else setZoeData({});
      if (no) setNoemiData(no); else setNoemiData({});
      if (sc) setShopChk(sc);
      if (se) setShopExtra(se);
      if (nt) setNotes({ ...DEFAULT_NOTES, ...nt });
      if (sg) setSugg({ ...DEFAULT_SUGG, ...sg });
      setLastSync(new Date());
    } catch (e) { console.error(e); }
    if (spin) setSyncing(false);
  }, [wk, wkZ, wkN, weekOff]);

  useEffect(() => {
    loadAll(true);
    channelRef.current = supabase
      .channel("piano_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "piano_pasti" }, () => loadAll(false))
      .subscribe(status => setConnected(status === "SUBSCRIBED"));
    return () => { if (channelRef.current) supabase.removeChannel(channelRef.current); };
  }, [loadAll]);

  // ── HELPERS ──
  const upd = (data, set, key, day, field, val) => {
    const next = { ...data, [day]: { ...(data[day] || {}), [field]: val } };
    set(next); dbSet(key, next);
  };
  const insertSugg = (text, data, set, key, field) => {
    for (const d of DAYS) {
      if (!(data[d.key]?.[field] || "").trim()) { upd(data, set, key, d.key, field, text); return; }
    }
  };
  const toggleChk = (id) => {
    const next = shopChk.includes(id) ? shopChk.filter(x => x !== id) : [...shopChk, id];
    setShopChk(next); dbSet("shop_chk", next);
  };
  const addShop = (cat) => {
    const val = (newItm[cat] || "").trim(); if (!val) return;
    const next = { ...shopExtra, [cat]: [...(shopExtra[cat] || []), val] };
    setShopExtra(next); dbSet("shop_extra", next);
    setNewItm({ ...newItm, [cat]: "" });
  };
  const updNote = (k, v) => { const n = { ...notes, [k]: v }; setNotes(n); dbSet("notes", n); };

  // ── SUGGERIMENTI CRUD ──
  const addSugg = (cat) => {
    const val = (newSuggText[cat] || "").trim(); if (!val) return;
    const next = { ...sugg, [cat]: [...(sugg[cat] || []), val] };
    setSugg(next); dbSet("suggerimenti", next);
    setNewSuggText({ ...newSuggText, [cat]: "" });
  };
  const deleteSugg = (cat, idx) => {
    const next = { ...sugg, [cat]: sugg[cat].filter((_, i) => i !== idx) };
    setSugg(next); dbSet("suggerimenti", next);
  };
  const startEdit = (cat, idx) => {
    setEditingIdx({ cat, idx });
    setEditingText(sugg[cat][idx]);
  };
  const saveEdit = () => {
    if (!editingIdx) return;
    const { cat, idx } = editingIdx;
    const updated = [...sugg[cat]];
    updated[idx] = editingText.trim();
    const next = { ...sugg, [cat]: updated };
    setSugg(next); dbSet("suggerimenti", next);
    setEditingIdx(null); setEditingText("");
  };

  // ── DATE ──
  const dates = (() => {
    const d = new Date(); d.setDate(d.getDate() + weekOff * 7);
    const mon = new Date(d); mon.setDate(d.getDate() - (d.getDay() || 7) + 1);
    return DAYS.map((_, i) => { const dd = new Date(mon); dd.setDate(mon.getDate() + i); return dd; });
  })();
  const fmt = d => d.toLocaleDateString("it-IT", { day: "2-digit", month: "short" });
  const syncTxt = lastSync ? lastSync.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "–";

  // ── UI COMPONENTS ──
  const Field = ({ label, color, value, onChange, rows = 2 }) => {
    const empty = !(value || "").trim();
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: ".65rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".07em", color, opacity: .85 }}>{label}</span>
        <textarea rows={rows} value={value || ""} placeholder="scrivi..." onChange={e => onChange(e.target.value)}
          style={{ width: "100%", padding: "6px 9px", border: `1.5px ${empty ? "dashed" : "solid"} ${empty ? "#d8cfc6" : "#ddd8d0"}`, borderRadius: 7, fontFamily: "'DM Sans',sans-serif", fontSize: ".82rem", background: empty ? "#f8f4ee" : S.white, color: S.bark, resize: "none", minHeight: 34, opacity: empty ? .6 : 1 }}
          onFocus={e => { e.target.style.borderColor = color; e.target.style.background = S.white; e.target.style.opacity = "1"; }}
          onBlur={e => { e.target.style.borderColor = empty ? "#d8cfc6" : "#ddd8d0"; e.target.style.background = empty ? "#f8f4ee" : S.white; e.target.style.opacity = empty ? ".6" : "1"; }}
        />
      </div>
    );
  };

  const DayCard = ({ day, i, children }) => (
    <div style={{ background: S.white, borderRadius: 12, boxShadow: "0 2px 14px rgba(74,55,40,.09)", overflow: "hidden" }}>
      <div style={{ background: DAY_COLORS[day.key], padding: "9px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", fontWeight: 700, color: S.white }}>{day.name}</span>
        <span style={{ fontSize: ".72rem", color: "rgba(255,255,255,.8)" }}>{fmt(dates[i])}</span>
      </div>
      <div style={{ padding: "10px 12px 14px", display: "flex", flexDirection: "column", gap: 8 }}>{children}</div>
    </div>
  );

  const SuggBar = ({ title, items, color, onInsert }) => (
    <div style={{ background: S.white, borderRadius: 12, boxShadow: "0 2px 14px rgba(74,55,40,.09)", padding: "13px 17px", marginBottom: 14 }}>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: ".92rem", color, marginBottom: 9 }}>{title}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {(items || []).map((s, i) => (
          <span key={i} onClick={() => onInsert(s)}
            style={{ padding: "4px 11px", borderRadius: 20, fontSize: ".74rem", fontWeight: 600, cursor: "pointer", border: `1.5px solid ${color}`, color, background: color + "18" }}>
            {s}
          </span>
        ))}
      </div>
    </div>
  );

  // ── SEZIONE GESTIONE SUGGERIMENTI ──
  const SuggManager = ({ cat, title, color }) => (
    <div style={{ background: S.white, borderRadius: 12, boxShadow: "0 2px 14px rgba(74,55,40,.09)", padding: "16px 18px", marginBottom: 14 }}>
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1rem", color, marginBottom: 12 }}>{title}</div>

      {(sugg[cat] || []).map((item, idx) => (
        <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: `1px solid ${S.sand}` }}>
          {editingIdx?.cat === cat && editingIdx?.idx === idx ? (
            <>
              <input value={editingText} onChange={e => setEditingText(e.target.value)}
                onKeyDown={e => e.key === "Enter" && saveEdit()}
                style={{ flex: 1, padding: "5px 8px", border: `1.5px solid ${color}`, borderRadius: 7, fontFamily: "'DM Sans',sans-serif", fontSize: ".83rem", background: S.white, color: S.bark }} />
              <button onClick={saveEdit}
                style={{ background: color, color: S.white, border: "none", borderRadius: 7, padding: "5px 11px", cursor: "pointer", fontSize: ".8rem", fontWeight: 600 }}>✓</button>
              <button onClick={() => setEditingIdx(null)}
                style={{ background: "#eee", color: S.bark, border: "none", borderRadius: 7, padding: "5px 9px", cursor: "pointer", fontSize: ".8rem" }}>✕</button>
            </>
          ) : (
            <>
              <span style={{ flex: 1, fontSize: ".84rem", color: S.bark }}>{item}</span>
              <button onClick={() => startEdit(cat, idx)}
                style={{ background: "none", border: `1px solid ${color}`, color, borderRadius: 6, padding: "3px 9px", cursor: "pointer", fontSize: ".75rem" }}>✏️ modifica</button>
              <button onClick={() => deleteSugg(cat, idx)}
                style={{ background: "none", border: "1px solid #e0aaaa", color: S.rose, borderRadius: 6, padding: "3px 9px", cursor: "pointer", fontSize: ".75rem" }}>🗑 elimina</button>
            </>
          )}
        </div>
      ))}

      <div style={{ display: "flex", gap: 7, marginTop: 12 }}>
        <input value={newSuggText[cat] || ""} placeholder="Aggiungi nuovo suggerimento..."
          onChange={e => setNewSuggText({ ...newSuggText, [cat]: e.target.value })}
          onKeyDown={e => e.key === "Enter" && addSugg(cat)}
          style={{ flex: 1, padding: "7px 10px", border: `1.5px dashed ${color}`, borderRadius: 8, fontFamily: "'DM Sans',sans-serif", fontSize: ".83rem", background: S.sand, color: S.bark }} />
        <button onClick={() => addSugg(cat)}
          style={{ background: color, color: S.white, border: "none", borderRadius: 8, padding: "7px 16px", cursor: "pointer", fontWeight: 700, fontSize: ".85rem" }}>+ Aggiungi</button>
      </div>
    </div>
  );

  const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(265px,1fr))", gap: 14 };

  return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", background: S.cream, minHeight: "100vh", color: S.bark }}>

      {/* HEADER */}
      <div style={{ background: S.sage, padding: "13px 18px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 2px 12px rgba(0,0,0,.18)", position: "sticky", top: 0, zIndex: 100 }}>
        <span style={{ fontSize: "1.4rem" }}>🌿</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.2rem", color: S.white, fontWeight: 700, lineHeight: 1 }}>Piano Pasti</div>
          <div style={{ fontSize: ".72rem", color: "rgba(255,255,255,.75)", marginTop: 2 }}>Monica · Cristian · Zoe · Noemi</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: connected ? "#7FFF7F" : "#ff9999", boxShadow: connected ? "0 0 5px #7FFF7F" : "none" }} />
            <span style={{ fontSize: ".68rem", color: "rgba(255,255,255,.8)" }}>{connected ? "live" : syncing ? "connessione..." : "offline"}</span>
          </div>
          <span style={{ fontSize: ".65rem", color: "rgba(255,255,255,.6)" }}>{syncTxt}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button onClick={() => setWeekOff(w => w - 1)} style={{ background: "rgba(255,255,255,.2)", border: "none", color: S.white, width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
          <span style={{ fontSize: ".78rem", color: "rgba(255,255,255,.9)", minWidth: 128, textAlign: "center" }}>{`${fmt(dates[0])} – ${fmt(dates[6])}`}</span>
          <button onClick={() => setWeekOff(w => w + 1)} style={{ background: "rgba(255,255,255,.2)", border: "none", color: S.white, width: 28, height: 28, borderRadius: "50%", cursor: "pointer", fontSize: "1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", background: S.sand, borderBottom: "2px solid #e0d4c0", overflowX: "auto" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: "11px 16px", border: "none", background: "none", fontFamily: "'DM Sans',sans-serif", fontSize: ".82rem", fontWeight: tab === t.id ? 700 : 400, color: tab === t.id ? S.sage : S.barkL, cursor: "pointer", whiteSpace: "nowrap", borderBottom: tab === t.id ? `3px solid ${S.sage}` : "3px solid transparent", marginBottom: -2 }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: "18px 16px 60px", maxWidth: 1080, margin: "0 auto" }}>

        {/* CENE */}
        {tab === "cene" && <>
          <SuggBar title="💡 Idee cena — clicca per inserire nel primo giorno libero" items={sugg.cena} color={S.sage} onInsert={s => insertSugg(s, ceneData, setCeneData, wk, "cena")} />
          <div style={grid}>
            {DAYS.map((day, i) => (
              <DayCard key={day.key} day={day} i={i}>
                <Field label="🍽 Cena" color={S.sage} value={ceneData[day.key]?.cena} onChange={v => upd(ceneData, setCeneData, wk, day.key, "cena", v)} />
                <Field label="🎒 Pranzo Zoe (avanzo)" color={S.sky} value={ceneData[day.key]?.pranzo_zoe} onChange={v => upd(ceneData, setCeneData, wk, day.key, "pranzo_zoe", v)} />
                <Field label="👶 Noemi – adattamento" color="#B06080" value={ceneData[day.key]?.noemi_cena} onChange={v => upd(ceneData, setCeneData, wk, day.key, "noemi_cena", v)} />
              </DayCard>
            ))}
          </div>
        </>}

        {/* ZOE */}
        {tab === "zoe" && <>
          <SuggBar title="🌞 Idee colazione per Zoe" items={sugg.zoe_col} color={S.sun} onInsert={s => insertSugg(s, zoeData, setZoeData, wkZ, "colazione")} />
          <SuggBar title="🍎 Idee merende per Zoe" items={sugg.zoe_mer} color={S.rose} onInsert={s => insertSugg(s, zoeData, setZoeData, wkZ, "merenda1")} />
          <div style={grid}>
            {DAYS.map((day, i) => (
              <DayCard key={day.key} day={day} i={i}>
                <Field label="🌞 Colazione" color={S.sun} value={zoeData[day.key]?.colazione} onChange={v => upd(zoeData, setZoeData, wkZ, day.key, "colazione", v)} />
                <Field label="🍎 Merenda mattina (scuola)" color={S.rose} value={zoeData[day.key]?.merenda1} onChange={v => upd(zoeData, setZoeData, wkZ, day.key, "merenda1", v)} />
                <Field label="🌿 Merenda pomeriggio" color={S.lilac} value={zoeData[day.key]?.merenda2} onChange={v => upd(zoeData, setZoeData, wkZ, day.key, "merenda2", v)} />
              </DayCard>
            ))}
          </div>
        </>}

        {/* NOEMI */}
        {tab === "noemi" && <>
          <SuggBar title="👶 Idee pasti Noemi (1 anno)" items={sugg.noemi} color="#B06080" onInsert={s => insertSugg(s, noemiData, setNoemiData, wkN, "pranzo")} />
          <div style={grid}>
            {DAYS.map((day, i) => (
              <DayCard key={day.key} day={day} i={i}>
                <Field label="🌅 Colazione" color={S.sun} value={noemiData[day.key]?.colazione} onChange={v => upd(noemiData, setNoemiData, wkN, day.key, "colazione", v)} />
                <Field label="🍽 Pranzo" color={S.sage} value={noemiData[day.key]?.pranzo} onChange={v => upd(noemiData, setNoemiData, wkN, day.key, "pranzo", v)} />
                <Field label="🍎 Merenda" color={S.rose} value={noemiData[day.key]?.merenda} onChange={v => upd(noemiData, setNoemiData, wkN, day.key, "merenda", v)} />
                <Field label="🌙 Cena" color="#B06080" value={noemiData[day.key]?.cena} onChange={v => upd(noemiData, setNoemiData, wkN, day.key, "cena", v)} />
              </DayCard>
            ))}
          </div>
        </>}

        {/* SPESA */}
        {tab === "spesa" && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem" }}>🛒 Lista della spesa</div>
            <button onClick={() => { setShopChk([]); dbSet("shop_chk", []); }}
              style={{ background: S.rose, color: S.white, border: "none", borderRadius: 8, padding: "6px 14px", cursor: "pointer", fontSize: ".8rem", fontWeight: 600 }}>
              Cancella spuntate
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(185px,1fr))", gap: 12 }}>
            {Object.entries(SHOP_CATS).map(([cat, items]) => {
              const all = [...items, ...(shopExtra[cat] || [])];
              return (
                <div key={cat} style={{ background: S.white, borderRadius: 12, boxShadow: "0 2px 14px rgba(74,55,40,.09)", padding: "13px 15px" }}>
                  <div style={{ fontSize: ".74rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: ".06em", color: S.sage, marginBottom: 8 }}>{cat}</div>
                  {all.map(item => {
                    const id = `${cat}__${item}`;
                    const done = shopChk.includes(id);
                    return (
                      <div key={item} style={{ display: "flex", alignItems: "center", gap: 7, padding: "3px 0", borderBottom: `1px solid ${S.sand}` }}>
                        <input type="checkbox" checked={done} onChange={() => toggleChk(id)} style={{ accentColor: S.sage, width: 14, height: 14, cursor: "pointer" }} />
                        <span onClick={() => toggleChk(id)} style={{ fontSize: ".82rem", cursor: "pointer", textDecoration: done ? "line-through" : "none", opacity: done ? .38 : 1 }}>{item}</span>
                      </div>
                    );
                  })}
                  <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
                    <input value={newItm[cat] || ""} placeholder="aggiungi..."
                      onChange={e => setNewItm({ ...newItm, [cat]: e.target.value })}
                      onKeyDown={e => e.key === "Enter" && addShop(cat)}
                      style={{ flex: 1, padding: "4px 7px", border: "1.5px dashed #ccc", borderRadius: 6, fontSize: ".78rem", fontFamily: "'DM Sans',sans-serif", background: S.sand, color: S.bark }} />
                    <button onClick={() => addShop(cat)} style={{ background: S.sage, color: S.white, border: "none", borderRadius: 6, padding: "4px 9px", cursor: "pointer", fontWeight: 700 }}>+</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>}

        {/* SUGGERIMENTI */}
        {tab === "suggerimenti" && <>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", marginBottom: 6 }}>✏️ Gestisci i suggerimenti</div>
          <p style={{ fontSize: ".83rem", color: S.barkL, marginBottom: 16 }}>Aggiungi, modifica o elimina i suggerimenti che appaiono nei tab Cene, Zoe e Noemi. Le modifiche si sincronizzano subito per tutta la famiglia.</p>
          <SuggManager cat="cena"    title="🍽 Suggerimenti Cena"              color={S.sage} />
          <SuggManager cat="zoe_col" title="🌞 Suggerimenti Colazione Zoe"     color={S.sun} />
          <SuggManager cat="zoe_mer" title="🍎 Suggerimenti Merende Zoe"       color={S.rose} />
          <SuggManager cat="noemi"   title="👶 Suggerimenti Pasti Noemi"       color="#B06080" />
        </>}

        {/* NOTE */}
        {tab === "note" && <>
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "1.1rem", marginBottom: 14 }}>📝 Note della famiglia</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
            {[
              { k: "cristian", title: "💊 Cristian – reflusso & legumi",      color: S.rose },
              { k: "zoe",      title: "🥗 Zoe – sazietà senza calorie",       color: S.sage },
              { k: "noemi",    title: "👶 Noemi – sicurezza e consistenze",    color: "#B06080" },
              { k: "batch",    title: "⏱ Batch cooking & risparmio tempo",    color: S.sky },
            ].map(({ k, title, color }) => (
              <div key={k} style={{ background: S.white, borderRadius: 12, boxShadow: "0 2px 14px rgba(74,55,40,.09)", padding: "15px 17px" }}>
                <div style={{ fontFamily: "'Playfair Display',serif", fontSize: ".9rem", color, marginBottom: 8 }}>{title}</div>
                <textarea value={notes[k] || ""} onChange={e => updNote(k, e.target.value)} rows={7}
                  style={{ width: "100%", border: "1.5px solid #e0d8ce", borderRadius: 8, padding: 9, fontFamily: "'DM Sans',sans-serif", fontSize: ".82rem", background: S.sand, color: S.bark, resize: "vertical", minHeight: 110 }} />
              </div>
            ))}
          </div>
        </>}

      </div>

      {/* LIVE BADGE */}
      <div style={{ position: "fixed", bottom: 16, right: 16, background: connected ? S.sage : S.barkL, color: S.white, borderRadius: 20, padding: "7px 15px", fontSize: ".75rem", fontWeight: 600, boxShadow: "0 4px 16px rgba(92,122,92,.4)", display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 7, height: 7, borderRadius: "50%", background: connected ? "#7FFF7F" : "#ff9999" }} />
        {connected ? "Live · aggiornamento istantaneo" : "Connessione in corso..."}
      </div>

    </div>
  );
}
