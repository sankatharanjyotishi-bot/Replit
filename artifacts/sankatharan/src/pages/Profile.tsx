import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Edit2, Check, X, Trash2, Plus, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Kundli {
  id: number;
  name: string;
  dob: string;
  birthTime: string;
  birthPlace: string;
  createdAt: string;
}

async function apiFetch(path: string, token: string, opts?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(opts?.headers ?? {}),
    },
  });
  return res.json();
}

export default function Profile() {
  const [, navigate] = useLocation();
  const { user, token, logout, setUser } = useAuth();

  const [kundlis, setKundlis] = useState<Kundli[]>([]);
  const [loadingKundlis, setLoadingKundlis] = useState(true);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? "");
  const [savingName, setSavingName] = useState(false);
  const [showAddKundli, setShowAddKundli] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", dob: "", birthTime: "", birthPlace: "" });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchKundlis();
  }, [token]);

  async function fetchKundlis() {
    setLoadingKundlis(true);
    try {
      const data = await apiFetch("/api/profile/kundlis", token!);
      setKundlis(data.kundlis ?? []);
    } finally {
      setLoadingKundlis(false);
    }
  }

  async function saveName() {
    if (!nameInput.trim()) return;
    setSavingName(true);
    try {
      const data = await apiFetch("/api/profile", token!, {
        method: "PUT",
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      if (data.user) { setUser(data.user); }
    } finally {
      setSavingName(false);
      setEditingName(false);
    }
  }

  async function addKundli() {
    const { name, dob, birthTime, birthPlace } = addForm;
    if (!name || !dob || !birthTime || !birthPlace) {
      setAddError("सभी फ़ील्ड भरें"); return;
    }
    setAddLoading(true);
    setAddError("");
    try {
      const data = await apiFetch("/api/profile/kundlis", token!, {
        method: "POST",
        body: JSON.stringify({ name, dob, birthTime, birthPlace }),
      });
      if (data.kundli) {
        setKundlis(prev => [...prev, data.kundli]);
        setShowAddKundli(false);
        setAddForm({ name: "", dob: "", birthTime: "", birthPlace: "" });
      }
    } finally {
      setAddLoading(false);
    }
  }

  async function deleteKundli(id: number) {
    await apiFetch(`/api/profile/kundlis/${id}`, token!, { method: "DELETE" });
    setKundlis(prev => prev.filter(k => k.id !== id));
  }

  function doLogout() {
    logout();
    navigate("/");
  }

  const RASHIS = ["मेष","वृषभ","मिथुन","कर्क","सिंह","कन्या","तुला","वृश्चिक","धनु","मकर","कुम्भ","मीन"];
  function rashiFromDob(dob: string) {
    const d = new Date(dob);
    const m = d.getMonth() + 1, day = d.getDate();
    const borders = [[3,21],[4,20],[5,21],[6,21],[7,23],[8,23],[9,23],[10,23],[11,22],[12,22],[1,20],[2,19],[3,21]];
    for (let i = 0; i < 12; i++) {
      const [sm, sd] = borders[i], [em, ed] = borders[i + 1];
      if ((m === sm && day >= sd) || (m > sm && m < em) || (m === em && day < ed)) return RASHIS[i];
    }
    return "मेष";
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pb-8" style={{ background: "#fff7ed" }}>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-orange-100" style={{ boxShadow: "0 2px 12px rgba(180,60,0,0.08)" }}>
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="w-8 h-8 flex items-center justify-center rounded-full border-none bg-transparent cursor-pointer" style={{ color: "#7f1d1d" }}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>मेरी प्रोफाइल</div>
          </div>
          <button onClick={doLogout} className="flex items-center gap-1.5 border-none bg-transparent cursor-pointer px-3 py-1.5 rounded-xl" style={{ color: "#b91c1c", background: "#fee2e2" }}>
            <LogOut className="w-4 h-4" />
            <span className="hindi-body text-xs font-semibold">लॉगआउट</span>
          </button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 pt-5 space-y-4">

        {/* Profile card */}
        <div className="bg-white rounded-2xl p-5 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)" }}>
              🧘
            </div>
            <div className="flex-1 min-w-0">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    value={nameInput}
                    onChange={e => setNameInput(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && saveName()}
                    className="flex-1 border border-orange-200 rounded-lg px-2 py-1 text-sm font-semibold outline-none"
                    style={{ color: "#1f2937", fontFamily: "Noto Sans Devanagari" }}
                    placeholder="आपका नाम"
                  />
                  <button onClick={saveName} disabled={savingName} className="w-7 h-7 rounded-lg flex items-center justify-center border-none cursor-pointer" style={{ background: "#dcfce7" }}>
                    <Check className="w-4 h-4" style={{ color: "#16a34a" }} />
                  </button>
                  <button onClick={() => setEditingName(false)} className="w-7 h-7 rounded-lg flex items-center justify-center border-none cursor-pointer" style={{ background: "#fee2e2" }}>
                    <X className="w-4 h-4" style={{ color: "#b91c1c" }} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="hindi-title font-bold text-base" style={{ color: "#1f2937" }}>
                    {user.name || "नाम सेट करें"}
                  </span>
                  <button onClick={() => { setNameInput(user.name ?? ""); setEditingName(true); }} className="w-6 h-6 rounded-lg flex items-center justify-center border-none cursor-pointer" style={{ background: "#fff7ed" }}>
                    <Edit2 className="w-3 h-3" style={{ color: "#ea580c" }} />
                  </button>
                </div>
              )}
              <div className="hindi-body text-sm mt-0.5" style={{ color: "#9ca3af" }}>+91 {user.phone}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-orange-50">
            {[
              { icon: "⭐", label: "कुंडलियाँ", value: String(kundlis.length) },
              { icon: "🧘", label: "सदस्य", value: "मुफ़्त" },
              { icon: "🪔", label: "परामर्श", value: "0" },
            ].map(s => (
              <div key={s.label} className="text-center rounded-xl py-2.5" style={{ background: "#fff7ed" }}>
                <div className="text-lg">{s.icon}</div>
                <div className="font-bold text-sm mt-0.5" style={{ color: "#7f1d1d", fontFamily: "Poppins" }}>{s.value}</div>
                <div className="hindi-body text-[10px] mt-0.5" style={{ color: "#9ca3af" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Saved Kundlis */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="hindi-title font-bold text-sm" style={{ color: "#7f1d1d" }}>⭐ सहेजी गई कुंडलियाँ</h3>
            <button
              onClick={() => setShowAddKundli(true)}
              className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1.5 rounded-xl border-none cursor-pointer hindi-body"
              style={{ background: "linear-gradient(135deg,#7f1d1d,#ea580c)", color: "#fff" }}
            >
              <Plus className="w-3 h-3" /> नई कुंडली
            </button>
          </div>

          {loadingKundlis ? (
            <div className="text-center py-8">
              <div className="text-3xl animate-spin inline-block">⭐</div>
            </div>
          ) : kundlis.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📜</div>
              <div className="hindi-body text-sm" style={{ color: "#9ca3af" }}>अभी कोई कुंडली नहीं</div>
              <button
                onClick={() => setShowAddKundli(true)}
                className="mt-3 hindi-body text-xs px-4 py-2 rounded-xl border-none cursor-pointer font-semibold"
                style={{ background: "#fff7ed", color: "#b91c1c" }}
              >
                + अभी जोड़ें
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {kundlis.map(k => (
                <div key={k.id} className="flex items-center gap-3 rounded-xl p-3 border group" style={{ background: "#fff7ed", borderColor: "rgba(185,28,28,0.08)" }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: "linear-gradient(135deg,#fef3c7,#fde68a)" }}>
                    ♈
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="hindi-title font-bold text-sm" style={{ color: "#1f2937" }}>{k.name}</div>
                    <div className="hindi-body text-[11px] mt-0.5" style={{ color: "#9ca3af" }}>
                      {new Date(k.dob).toLocaleDateString("en-IN")} · {k.birthTime} · {k.birthPlace}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: "#fff7ed", color: "#b91c1c", border: "1px solid rgba(185,28,28,0.15)" }}>
                        राशि: {rashiFromDob(k.dob)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      onClick={() => navigate(`/horoscope`)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer"
                      style={{ background: "#fff7ed" }}
                      title="कुंडली देखें"
                    >
                      <ChevronRight className="w-4 h-4" style={{ color: "#ea580c" }} />
                    </button>
                    <button
                      onClick={() => deleteKundli(k.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer"
                      style={{ background: "#fee2e2" }}
                      title="हटाएं"
                    >
                      <Trash2 className="w-4 h-4" style={{ color: "#b91c1c" }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100" style={{ boxShadow: "0 3px 20px rgba(180,60,0,0.09)" }}>
          <h3 className="hindi-title font-bold text-sm mb-3" style={{ color: "#7f1d1d" }}>🔗 त्वरित लिंक</h3>
          <div className="space-y-2">
            {[
              { icon: "📅", label: "आज का पंचांग", action: () => navigate("/panchang") },
              { icon: "🔮", label: "राशिफल देखें", action: () => navigate("/horoscope") },
              { icon: "💬", label: "AI आचार्य से पूछें", action: () => navigate("/") },
            ].map(l => (
              <button key={l.label} onClick={l.action} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl border-none cursor-pointer transition-colors" style={{ background: "#fff7ed" }}>
                <span className="text-xl">{l.icon}</span>
                <span className="hindi-body text-sm font-medium flex-1 text-left" style={{ color: "#374151" }}>{l.label}</span>
                <ChevronRight className="w-4 h-4" style={{ color: "#d1d5db" }} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Add Kundli modal */}
      {showAddKundli && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }} onClick={e => e.target === e.currentTarget && setShowAddKundli(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-lg p-5 pb-8" style={{ boxShadow: "0 -8px 40px rgba(0,0,0,0.15)" }}>
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="hindi-title font-bold text-base" style={{ color: "#7f1d1d" }}>⭐ नई कुंडली जोड़ें</h3>
              <button onClick={() => setShowAddKundli(false)} className="w-8 h-8 rounded-full flex items-center justify-center border-none cursor-pointer" style={{ background: "#f3f4f6" }}>
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>
            <div className="space-y-3">
              {[
                { key: "name", label: "नाम *", placeholder: "जैसे: राहुल कुमार", type: "text" },
                { key: "dob", label: "जन्म तिथि *", placeholder: "", type: "date" },
                { key: "birthTime", label: "जन्म समय *", placeholder: "", type: "time" },
                { key: "birthPlace", label: "जन्म स्थान *", placeholder: "जैसे: Delhi, Varanasi", type: "text" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block hindi-body text-xs font-semibold mb-1.5" style={{ color: "#6b7280" }}>{f.label}</label>
                  <input
                    type={f.type}
                    value={addForm[f.key as keyof typeof addForm]}
                    placeholder={f.placeholder}
                    onChange={e => { setAddForm(prev => ({ ...prev, [f.key]: e.target.value })); setAddError(""); }}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none transition-all"
                    style={{ fontFamily: "Noto Sans Devanagari, Poppins", color: "#1f2937" }}
                  />
                </div>
              ))}
              {addError && <p className="hindi-body text-xs" style={{ color: "#dc2626" }}>{addError}</p>}
              <button
                onClick={addKundli}
                disabled={addLoading}
                className="w-full py-3.5 rounded-xl font-bold text-white border-none cursor-pointer hindi-title text-sm"
                style={{ background: "linear-gradient(135deg,#7f1d1d,#b91c1c,#ea580c)", boxShadow: "0 4px 16px rgba(185,28,28,0.25)" }}
              >
                {addLoading ? "सहेज रहे हैं..." : "कुंडली सहेजें ⭐"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
