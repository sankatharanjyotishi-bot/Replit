import { useState, useRef, useEffect, useCallback, useId } from "react";

/* ─── Public types ──────────────────────────────────────────────────────── */
export interface GeoPlace {
  name:     string;   // Short city/town name shown in the input box
  fullName: string;   // "City, State, Country" label shown in the dropdown
  lat:      number;
  lon:      number;
}

/* ─── Nominatim raw response ────────────────────────────────────────────── */
interface NominatimResult {
  display_name: string;
  name:         string;
  lat:          string;
  lon:          string;
  address?: {
    city?: string; town?: string; village?: string;
    municipality?: string; state?: string; country?: string;
  };
}

/* ─── Props ─────────────────────────────────────────────────────────────── */
interface Props {
  /** Text currently shown in the input box. */
  value:        string;
  /** True once the user has picked a verified location from the list. */
  isVerified:   boolean;
  /** Called when user clicks / taps an item in the dropdown. */
  onSelect:     (place: GeoPlace) => void;
  /** Called on every keystroke — parent should clear verified flag. */
  onTextChange: (text: string) => void;
  placeholder?:  string;
  inputStyle?:   React.CSSProperties;
  /** When true, border turns yellow until a location is verified. */
  required?:     boolean;
}

/* ─── Component ─────────────────────────────────────────────────────────── */
export default function LocationAutocomplete({
  value, isVerified, onSelect, onTextChange,
  placeholder, inputStyle, required,
}: Props) {

  const [results, setResults] = useState<GeoPlace[]>([]);
  const [open,    setOpen]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0, width: 320 });

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uid = useId();

  /* Measure input rect and store for fixed-position dropdown */
  const updateDropPos = useCallback(() => {
    const rect = inputRef.current?.getBoundingClientRect();
    if (rect) setDropPos({ top: rect.bottom + 6, left: rect.left, width: rect.width });
  }, []);

  /* Nominatim search — debounced, abortable */
  const search = useCallback(async (q: string) => {
    if (q.trim().length < 2) { setResults([]); setOpen(false); return; }

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);

    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("q",              q);
      url.searchParams.set("format",         "json");
      url.searchParams.set("limit",          "8");
      url.searchParams.set("addressdetails", "1");
      // English primary, Hindi secondary so display_name is readable
      url.searchParams.set("accept-language", "en,hi");

      const res  = await fetch(url.toString(), {
        headers: { "User-Agent": "Sankatharan/1.0 (www.sankatharan.in)" },
        signal: ac.signal,
      });
      const data: NominatimResult[] = await res.json();

      const places: GeoPlace[] = data.map(r => {
        const a     = r.address ?? {};
        const short = (
          a.city ?? a.town ?? a.municipality ?? a.village ?? r.name ?? r.display_name.split(",")[0]
        ).trim();
        // Concise subtitle: up to 3 comma-separated parts
        const label = r.display_name.split(",").map(s => s.trim()).filter(Boolean).slice(0, 3).join(", ");
        return { name: short, fullName: label, lat: parseFloat(r.lat), lon: parseFloat(r.lon) };
      });

      setResults(places);
      if (places.length > 0) { updateDropPos(); setOpen(true); }
      else setOpen(false);

    } catch (e) {
      if ((e as { name?: string }).name !== "AbortError") { setResults([]); setOpen(false); }
    } finally {
      setLoading(false);
    }
  }, [updateDropPos]);

  /* Keystroke handler */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTextChange(e.target.value);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(e.target.value), 400);
  };

  /* Selection handler — use mousedown/touchstart so it fires before onBlur */
  const handleSelect = (place: GeoPlace) => {
    onSelect(place);
    setOpen(false);
    setResults([]);
  };

  /* Keep dropdown anchored on scroll/resize */
  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", updateDropPos, true);
    window.addEventListener("resize", updateDropPos);
    return () => {
      window.removeEventListener("scroll", updateDropPos, true);
      window.removeEventListener("resize", updateDropPos);
    };
  }, [open, updateDropPos]);

  /* Cleanup on unmount */
  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    abortRef.current?.abort();
  }, []);

  /* Dynamic border colour: green = verified, yellow = text but unverified, orange = empty */
  const borderColor = isVerified
    ? "#86efac"
    : value && !isVerified
      ? "#fcd34d"
      : (inputStyle?.borderColor ?? "#fed7aa");

  return (
    <>
      {/* Input wrapper */}
      <div style={{ position: "relative" }}>
        <input
          ref={inputRef}
          id={uid}
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          value={value}
          onChange={handleChange}
          onFocus={() => { updateDropPos(); if (results.length > 0) setOpen(true); }}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          placeholder={placeholder ?? "शहर / गाँव / जिला खोजें…"}
          required={required}
          style={{ ...inputStyle, paddingRight: 36, borderColor }}
        />
        {/* Status icon — right side of input */}
        <div style={{
          position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
          fontSize: 13, pointerEvents: "none", lineHeight: 1,
        }}>
          {loading ? "⏳" : isVerified ? "✅" : value ? "🔍" : "📍"}
        </div>
      </div>

      {/* Dropdown — fixed so keyboard never clips it */}
      {open && results.length > 0 && (
        <div
          role="listbox"
          aria-label="स्थान सुझाव"
          style={{
            position:   "fixed",
            top:        dropPos.top,
            left:       dropPos.left,
            width:      dropPos.width,
            zIndex:     9999,
            background: "#fff",
            border:     "1.5px solid #fed7aa",
            borderRadius: 12,
            boxShadow:  "0 8px 32px rgba(180,60,0,0.16)",
            maxHeight:  220,
            overflowY:  "auto",
            WebkitOverflowScrolling: "touch",
          } as React.CSSProperties}
        >
          {results.map((place, i) => (
            <button
              key={i}
              role="option"
              onMouseDown={e => { e.preventDefault(); handleSelect(place); }}
              onTouchStart={() => handleSelect(place)}
              style={{
                display: "block", width: "100%", textAlign: "left",
                padding: "10px 14px", border: "none", background: "transparent",
                cursor: "pointer",
                borderBottom: i < results.length - 1 ? "1px solid #fff7ed" : "none",
              }}
            >
              {/* City name — Calibri for Latin, Noto for Devanagari */}
              <div style={{
                fontSize: 13, fontWeight: 600, color: "#1d1d1d", lineHeight: 1.3,
                fontFamily: "'Calibri','Carlito',sans-serif",
              }}>
                {place.name}
              </div>
              {/* Full label (truncated) */}
              <div style={{
                fontSize: 10, color: "#9ca3af", marginTop: 2,
                fontFamily: "'Calibri','Carlito',sans-serif",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {place.fullName}
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
