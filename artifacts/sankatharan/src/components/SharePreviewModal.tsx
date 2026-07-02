import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  shareFromBlob,
  downloadBlob,
  generatePanchangCard,
  CARD_THEMES,
  DEFAULT_CARD_THEME_ID,
  type PanchangCardData,
} from "@/lib/panchangCard";

interface SharePreviewModalProps {
  imageUrl: string;
  blob: Blob;
  cardTitle: string;
  onClose: () => void;
  fileName?: string;
  aspectRatio?: string;
  /** When provided, a theme picker is shown that regenerates the card. */
  cardData?: PanchangCardData;
}

const LONG_PRESS_MS = 600;

export default function SharePreviewModal({
  imageUrl,
  blob,
  cardTitle,
  onClose,
  fileName = "panchang-sankatharan.png",
  aspectRatio = "3 / 4",
  cardData,
}: SharePreviewModalProps) {
  const [sharing, setSharing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pressing, setPressing] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);

  // Theme picking — the default theme reuses the blob/url passed by the parent;
  // other themes are generated on demand and cached for the modal's lifetime.
  const [themeId, setThemeId] = useState(DEFAULT_CARD_THEME_ID);
  const [regenerating, setRegenerating] = useState(false);
  const [activeBlob, setActiveBlob] = useState(blob);
  const [activeUrl, setActiveUrl] = useState(imageUrl);
  const themeCacheRef = useRef<Map<string, { blob: Blob; url: string }>>(new Map());
  const createdUrlsRef = useRef<string[]>([]);

  // Keep the default preview in sync if the parent swaps the blob/url.
  useEffect(() => {
    if (themeId === DEFAULT_CARD_THEME_ID) {
      setActiveBlob(blob);
      setActiveUrl(imageUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blob, imageUrl]);

  // Revoke any object URLs the modal created when it unmounts.
  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const selectTheme = useCallback(
    async (id: string) => {
      if (id === themeId || regenerating) return;

      if (id === DEFAULT_CARD_THEME_ID) {
        setThemeId(id);
        setActiveBlob(blob);
        setActiveUrl(imageUrl);
        return;
      }

      const cached = themeCacheRef.current.get(id);
      if (cached) {
        setThemeId(id);
        setActiveBlob(cached.blob);
        setActiveUrl(cached.url);
        return;
      }

      if (!cardData) return;
      setThemeId(id);
      setRegenerating(true);
      try {
        const newBlob = await generatePanchangCard(cardData, id);
        const url = URL.createObjectURL(newBlob);
        createdUrlsRef.current.push(url);
        themeCacheRef.current.set(id, { blob: newBlob, url });
        setActiveBlob(newBlob);
        setActiveUrl(url);
      } catch {
        // generation failed — revert selection to the current default preview
        setThemeId(DEFAULT_CARD_THEME_ID);
        setActiveBlob(blob);
        setActiveUrl(imageUrl);
      } finally {
        setRegenerating(false);
      }
    },
    [themeId, regenerating, blob, imageUrl, cardData],
  );

  const triggerSave = useCallback(() => {
    downloadBlob(activeBlob, fileName);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }, [activeBlob, fileName]);

  const handleTouchStart = useCallback(() => {
    didLongPress.current = false;
    setPressing(true);
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      setPressing(false);
      triggerSave();
    }, LONG_PRESS_MS);
  }, [triggerSave]);

  const cancelLongPress = useCallback(() => {
    setPressing(false);
    if (longPressTimer.current !== null) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      triggerSave();
    },
    [triggerSave],
  );

  const handleShare = async () => {
    setSharing(true);
    try {
      await shareFromBlob(activeBlob, cardTitle, fileName);
      onClose();
    } catch {
      // user cancelled share — stay open so they can try again or close
    } finally {
      setSharing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="sp-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(0,0,0,0.65)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
        }}
      >
        <motion.div
          key="sp-sheet"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 32, stiffness: 320 }}
          drag="y"
          dragDirectionLock
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.7 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 120 || info.velocity.y > 700) {
              onClose();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "#fff",
            borderRadius: "24px 24px 0 0",
            padding: "16px 20px 36px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "14px",
            maxWidth: 520,
            width: "100%",
            margin: "0 auto",
          }}
        >
          {/* Drag handle */}
          <div style={{ width: 40, height: 4, background: "#e5e7eb", borderRadius: 2, marginBottom: 2 }} />

          {/* Title */}
          <p
            className="hindi-title font-bold"
            style={{ fontSize: 15, color: "#C2410C", margin: 0 }}
          >
            शेयर पूर्वावलोकन
          </p>

          {/* Theme picker — only shown when card data is available to regenerate */}
          {cardData && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {CARD_THEMES.map((th) => {
                const selected = th.id === themeId;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => selectTheme(th.id)}
                    disabled={regenerating}
                    aria-label={th.label}
                    aria-pressed={selected}
                    title={th.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 4,
                      background: "none",
                      border: "none",
                      padding: 0,
                      cursor: regenerating ? "default" : "pointer",
                    }}
                  >
                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        background: th.swatch,
                        boxShadow: selected
                          ? "0 0 0 2px #fff, 0 0 0 4px #C2410C"
                          : "0 0 0 1px rgba(0,0,0,0.12)",
                        transition: "box-shadow 0.15s, transform 0.15s",
                        transform: selected ? "scale(1.08)" : "scale(1)",
                      }}
                    />
                    <span
                      className="hindi-body"
                      style={{
                        fontSize: 10,
                        color: selected ? "#C2410C" : "#9ca3af",
                        fontWeight: selected ? 700 : 500,
                      }}
                    >
                      {th.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Card preview — long-press or right-click to save */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div
              style={{
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 8px 32px rgba(0,0,0,0.20)",
                aspectRatio,
                width: "min(260px, 70vw)",
                flexShrink: 0,
                position: "relative",
                userSelect: "none",
                WebkitUserSelect: "none",
                cursor: "pointer",
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={cancelLongPress}
              onTouchMove={cancelLongPress}
              onContextMenu={handleContextMenu}
            >
              <img
                src={activeUrl}
                alt="कार्ड पूर्वावलोकन"
                draggable={false}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  pointerEvents: "none",
                }}
              />

              {/* Press-ring that fills over the long-press hold */}
              <AnimatePresence>
                {pressing && (
                  <motion.div
                    key="press-ring"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(0,0,0,0.28)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true">
                      <circle
                        cx="36"
                        cy="36"
                        r="30"
                        fill="none"
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="5"
                      />
                      <motion.circle
                        cx="36"
                        cy="36"
                        r="30"
                        fill="none"
                        stroke="#fff"
                        strokeWidth="5"
                        strokeLinecap="round"
                        transform="rotate(-90 36 36)"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        exit={{ pathLength: 0 }}
                        transition={{ duration: LONG_PRESS_MS / 1000, ease: "linear" }}
                      />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Regenerating overlay while a new theme renders */}
              <AnimatePresence>
                {regenerating && (
                  <motion.div
                    key="regen-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(0,0,0,0.32)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      width="34"
                      height="34"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="2.4"
                      style={{ animation: "spin 1s linear infinite" }}
                      aria-hidden="true"
                    >
                      <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* "Saved" overlay */}
              <AnimatePresence>
                {saved && (
                  <motion.div
                    key="saved-overlay"
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.18 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(0,0,0,0.52)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    <svg
                      width="44"
                      height="44"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#4ade80"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    <span
                      className="hindi-body"
                      style={{ color: "#fff", fontSize: 14, fontWeight: 700 }}
                    >
                      सहेजा गया!
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Hint label */}
            <p
              className="hindi-body"
              style={{
                margin: 0,
                fontSize: 11,
                color: "#9ca3af",
                textAlign: "center",
              }}
            >
              फ़ोटो सहेजने के लिए देर तक दबाएं
            </p>
          </div>

          {/* Action buttons */}
          <div style={{ width: "100%", display: "flex", gap: 10 }}>
            <button
              onClick={onClose}
              style={{
                flex: 1,
                padding: "13px 0",
                borderRadius: 16,
                border: "2px solid rgba(194,65,12,0.3)",
                background: "#fff7ed",
                color: "#C2410C",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "inherit",
                cursor: "pointer",
              }}
              className="hindi-body"
            >
              बंद करें
            </button>

            <button
              onClick={triggerSave}
              disabled={regenerating}
              style={{
                flex: 1.6,
                padding: "13px 0",
                borderRadius: 16,
                border: "2px solid rgba(194,65,12,0.45)",
                background: "#fff",
                color: "#C2410C",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "inherit",
                cursor: regenerating ? "not-allowed" : "pointer",
                opacity: regenerating ? 0.6 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
              className="hindi-title"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              फोटो सहेजें
            </button>

            <button
              onClick={handleShare}
              disabled={sharing || regenerating}
              style={{
                flex: 2,
                padding: "13px 0",
                borderRadius: 16,
                border: "none",
                background: sharing
                  ? "rgba(37,211,102,0.45)"
                  : "linear-gradient(135deg,#25d366,#128c7e)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "inherit",
                cursor: (sharing || regenerating) ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: sharing ? "none" : "0 4px 16px rgba(37,211,102,0.35)",
                transition: "background 0.2s",
                opacity: regenerating ? 0.6 : 1,
              }}
              className="hindi-title"
            >
              {sharing ? (
                <>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    style={{ animation: "spin 1s linear infinite" }}
                    aria-hidden="true"
                  >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
                  </svg>
                  भेजा जा रहा है…
                </>
              ) : (
                <>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="white" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp पर भेजें
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
