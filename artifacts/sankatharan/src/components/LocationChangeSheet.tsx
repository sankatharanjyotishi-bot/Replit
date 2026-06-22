import { useState, useMemo } from "react";
import { MapPin, Navigation, Search, X } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface CityOption {
  city: string;
  lat: number;
  lon: number;
  state?: string;
}

const POPULAR_CITIES: CityOption[] = [
  { city: "नई दिल्ली",    lat: 28.6139, lon: 77.2090, state: "Delhi" },
  { city: "मुंबई",        lat: 19.0760, lon: 72.8777, state: "Maharashtra" },
  { city: "बेंगलुरु",    lat: 12.9716, lon: 77.5946, state: "Karnataka" },
  { city: "कोलकाता",     lat: 22.5726, lon: 88.3639, state: "West Bengal" },
  { city: "चेन्नई",      lat: 13.0827, lon: 80.2707, state: "Tamil Nadu" },
  { city: "हैदराबाद",    lat: 17.3850, lon: 78.4867, state: "Telangana" },
  { city: "अहमदाबाद",   lat: 23.0225, lon: 72.5714, state: "Gujarat" },
  { city: "पुणे",         lat: 18.5204, lon: 73.8567, state: "Maharashtra" },
  { city: "जयपुर",       lat: 26.9124, lon: 75.7873, state: "Rajasthan" },
  { city: "लखनऊ",        lat: 26.8467, lon: 80.9462, state: "Uttar Pradesh" },
  { city: "कानपुर",      lat: 26.4499, lon: 80.3319, state: "Uttar Pradesh" },
  { city: "वाराणसी",    lat: 25.3176, lon: 82.9739, state: "Uttar Pradesh" },
  { city: "इंदौर",       lat: 22.7196, lon: 75.8577, state: "Madhya Pradesh" },
  { city: "भोपाल",       lat: 23.2599, lon: 77.4126, state: "Madhya Pradesh" },
  { city: "नागपुर",      lat: 21.1458, lon: 79.0882, state: "Maharashtra" },
  { city: "पटना",        lat: 25.5941, lon: 85.1376, state: "Bihar" },
  { city: "सूरत",        lat: 21.1702, lon: 72.8311, state: "Gujarat" },
  { city: "रायपुर",      lat: 21.2514, lon: 81.6296, state: "Chhattisgarh" },
  { city: "विशाखापत्तनम", lat: 17.6868, lon: 83.2185, state: "Andhra Pradesh" },
  { city: "कोची",        lat: 9.9312,  lon: 76.2673, state: "Kerala" },
  { city: "जोधपुर",     lat: 26.2389, lon: 73.0243, state: "Rajasthan" },
  { city: "उदयपुर",     lat: 24.5854, lon: 73.7125, state: "Rajasthan" },
  { city: "अमृतसर",    lat: 31.6340, lon: 74.8723, state: "Punjab" },
  { city: "चंडीगढ़",   lat: 30.7333, lon: 76.7794, state: "Chandigarh" },
  { city: "देहरादून",   lat: 30.3165, lon: 78.0322, state: "Uttarakhand" },
  { city: "हरिद्वार",  lat: 29.9457, lon: 78.1642, state: "Uttarakhand" },
  { city: "ऋषिकेश",   lat: 30.0869, lon: 78.2676, state: "Uttarakhand" },
  { city: "मथुरा",    lat: 27.4924, lon: 77.6737, state: "Uttar Pradesh" },
  { city: "अयोध्या",  lat: 26.7950, lon: 82.1940, state: "Uttar Pradesh" },
  { city: "प्रयागराज", lat: 25.4358, lon: 81.8463, state: "Uttar Pradesh" },
  { city: "गुरुग्राम", lat: 28.4595, lon: 77.0266, state: "Haryana" },
  { city: "नोएडा",   lat: 28.5355, lon: 77.3910, state: "Uttar Pradesh" },
  { city: "फरीदाबाद", lat: 28.4089, lon: 77.3178, state: "Haryana" },
  { city: "गाजियाबाद", lat: 28.6692, lon: 77.4538, state: "Uttar Pradesh" },
  { city: "मेरठ",    lat: 28.9845, lon: 77.7064, state: "Uttar Pradesh" },
  { city: "आगरा",    lat: 27.1767, lon: 78.0081, state: "Uttar Pradesh" },
  { city: "श्रीनगर", lat: 34.0837, lon: 74.7973, state: "J&K" },
  { city: "जम्मू",   lat: 32.7266, lon: 74.8570, state: "J&K" },
  { city: "शिमला",   lat: 31.1048, lon: 77.1734, state: "Himachal Pradesh" },
  { city: "भुवनेश्वर", lat: 20.2961, lon: 85.8245, state: "Odisha" },
  { city: "गुवाहाटी", lat: 26.1445, lon: 91.7362, state: "Assam" },
  { city: "इम्फाल",  lat: 24.8170, lon: 93.9368, state: "Manipur" },
  { city: "तिरुपति", lat: 13.6288, lon: 79.4192, state: "Andhra Pradesh" },
  { city: "मदुरई",   lat: 9.9252,  lon: 78.1198, state: "Tamil Nadu" },
  { city: "कोयंबत्तूर", lat: 11.0168, lon: 76.9558, state: "Tamil Nadu" },
  { city: "पुरी",    lat: 19.8135, lon: 85.8312, state: "Odisha" },
  { city: "द्वारका",  lat: 22.2394, lon: 68.9678, state: "Gujarat" },
];

interface Props {
  open: boolean;
  currentCity: string;
  onClose: () => void;
  onSelectCity: (loc: { lat: number; lon: number; city: string }) => void;
  onRedetect: () => void;
}

export default function LocationChangeSheet({ open, currentCity, onClose, onSelectCity, onRedetect }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_CITIES;
    return POPULAR_CITIES.filter(c =>
      c.city.includes(q) ||
      (c.state?.toLowerCase().includes(q) ?? false)
    );
  }, [query]);

  function handleSelect(c: CityOption) {
    onSelectCity({ lat: c.lat, lon: c.lon, city: c.city });
    setQuery("");
    onClose();
  }

  function handleRedetect() {
    onRedetect();
    setQuery("");
    onClose();
  }

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <SheetContent
        side="bottom"
        className="rounded-t-2xl px-0 pb-8 max-h-[80vh] flex flex-col"
        style={{ maxWidth: 512, margin: "0 auto" }}
      >
        <SheetHeader className="px-5 pb-2">
          <SheetTitle className="hindi-title text-base font-bold" style={{ color: "#C2410C" }}>
            📍 स्थान बदलें
          </SheetTitle>
          <p className="hindi-body text-xs text-gray-500 mt-0.5">
            वर्तमान: <span className="font-semibold text-orange-600">{currentCity}</span>
          </p>
        </SheetHeader>

        {/* Re-detect button */}
        <div className="px-5 mb-3">
          <button
            onClick={handleRedetect}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-orange-300 text-orange-600 font-semibold text-sm hindi-body active:bg-orange-50 transition-colors"
          >
            <Navigation className="w-4 h-4 flex-shrink-0" />
            मेरी वर्तमान स्थिति का उपयोग करें
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 px-5 mb-3">
          <div className="flex-1 h-px bg-orange-100" />
          <span className="text-[11px] text-gray-400 hindi-body">या शहर चुनें</span>
          <div className="flex-1 h-px bg-orange-100" />
        </div>

        {/* Search */}
        <div className="px-5 mb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="शहर खोजें..."
              className="w-full pl-9 pr-9 py-2 rounded-xl border border-orange-200 text-sm hindi-body outline-none focus:border-orange-400 bg-orange-50/50"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* City list */}
        <div className="flex-1 overflow-y-auto px-5 space-y-1 min-h-0">
          {filtered.length === 0 && (
            <p className="text-center text-gray-400 hindi-body text-sm py-6">कोई शहर नहीं मिला</p>
          )}
          {filtered.map((c) => {
            const isActive = c.city === currentCity;
            return (
              <button
                key={c.city}
                onClick={() => handleSelect(c)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors text-left active:bg-orange-100"
                style={{
                  background: isActive ? "rgba(249,115,22,0.08)" : "transparent",
                }}
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 flex-shrink-0" style={{ color: isActive ? "#C2410C" : "#9CA3AF" }} />
                  <span className="hindi-body text-sm font-medium text-gray-800">{c.city}</span>
                </div>
                <span className="text-[11px] text-gray-400" style={{ fontFamily: "'Calibri','Carlito',sans-serif" }}>
                  {c.state}
                </span>
              </button>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
