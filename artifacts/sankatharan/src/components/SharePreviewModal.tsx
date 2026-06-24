import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { shareFromBlob, downloadBlob } from "@/lib/panchangCard";

interface SharePreviewModalProps {
  imageUrl: string;
  blob: Blob;
  cardTitle: string;
  onClose: () => void;
  fileName?: string;
  aspectRatio?: string;
}

const LONG_PRESS_MS = 600;

export default function SharePreviewModal({
  imageUrl,
  blob,
  cardTitle,
  onClose,
  fileName = "panchang-sankatharan.png",
  aspectRatio = "3 / 4",
}: SharePreviewModalProps) {
  const [sharing, setSharing] = useState(false);
  const [saved, setSaved] = useState(false);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didLongPress = useRef(false);

  const triggerSave = useCallback(() => {
    downloadBlob(blob, fileName);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }, [blob, fileName]);

  const handleTouchStart = useCallback(() => {
    didLongPress.current = false;
    longPressTimer.current = setTimeout(() => {
      didLongPress.current = true;
      triggerSave();
    }, LONG_PRESS_MS);
  }, [triggerSave]);

  const cancelLongPress = useCallback(() => {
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
      await shareFromBlob(blob, cardTitle, fileName);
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
                src={imageUrl}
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
              onClick={handleShare}
              disabled={sharing}
              style={{
                flex: 2,
                padding: "13px 0",
                borderRadius: 16,
                border: "none",
                background: sharing
                  ? "rgba(194,65,12,0.5)"
                  : "linear-gradient(135deg,#EA580C,#C2410C)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "inherit",
                cursor: sharing ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: sharing ? "none" : "0 4px 16px rgba(194,65,12,0.30)",
                transition: "background 0.2s",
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
                  शेयर हो रहा है…
                </>
              ) : (
                <>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    aria-hidden="true"
                  >
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                  शेयर करें
                </>
              )}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
