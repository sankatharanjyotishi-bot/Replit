import { lazy, Suspense, useEffect } from "react";
import { useDarkMode } from "@/hooks/useDarkMode";
import { getRouteMeta, getCanonical } from "@/lib/pageMeta";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import i18n from "@/i18n";

// ── Eager — app shell & landing page ──────────────────────────────────────────
import Home from "@/pages/Home";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import WelcomeOverlay from "@/components/WelcomeOverlay";
import BackToTop from "@/components/BackToTop";
import OfflineBanner from "@/components/OfflineBanner";
import WhatsAppOptIn from "@/components/WhatsAppOptIn";
import NotifOptIn from "@/components/NotifOptIn";
import ExitIntent from "@/components/ExitIntent";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import StickyCallBar from "@/components/StickyCallBar";

// ── Lazy — loaded only when route is visited ──────────────────────────────────
const Horoscope         = lazy(() => import("@/pages/Horoscope"));
const Experts           = lazy(() => import("@/pages/Experts"));
const Panchang          = lazy(() => import("@/pages/Panchang"));
const Login             = lazy(() => import("@/pages/Login"));
const Profile           = lazy(() => import("@/pages/Profile"));
const Rashifal          = lazy(() => import("@/pages/Rashifal"));
const Upay              = lazy(() => import("@/pages/Upay"));
const Wallet            = lazy(() => import("@/pages/Wallet"));
const Gyan              = lazy(() => import("@/pages/Gyan"));
const AiAcharyaVoice    = lazy(() => import("@/pages/AiAcharyaVoice"));
const About             = lazy(() => import("@/pages/About"));
const Refer             = lazy(() => import("@/pages/Refer"));
const Privacy           = lazy(() => import("@/pages/Privacy"));
const Terms             = lazy(() => import("@/pages/Terms"));
const Personalized      = lazy(() => import("@/pages/Personalized"));
const ContentCalendar   = lazy(() => import("@/pages/ContentCalendar"));
const Dashboard         = lazy(() => import("@/pages/Dashboard"));
const Matching          = lazy(() => import("@/pages/Matching"));
const Numerology        = lazy(() => import("@/pages/Numerology"));
const PujaAkashvani     = lazy(() => import("@/pages/PujaAkashvani"));
const Consult           = lazy(() => import("@/pages/Consult"));
const Tarot             = lazy(() => import("@/pages/Tarot"));
const Palmistry         = lazy(() => import("@/pages/Palmistry"));
const Vastu             = lazy(() => import("@/pages/Vastu"));
const FreeKundli        = lazy(() => import("@/pages/FreeKundli"));
const WaContent         = lazy(() => import("@/pages/WaContent"));
const LoveCalculator    = lazy(() => import("@/pages/LoveCalculator"));
const FestivalCalendar  = lazy(() => import("@/pages/FestivalCalendar"));
const MuhuratFinder     = lazy(() => import("@/pages/MuhuratFinder"));
const GemstoneRecommender = lazy(() => import("@/pages/GemstoneRecommender"));
const NotFound          = lazy(() => import("@/pages/not-found"));
const AajKaRashifal     = lazy(() => import("@/pages/AajKaRashifal"));
const KundaliMilaan     = lazy(() => import("@/pages/KundaliMilaan"));
const MangalDosha       = lazy(() => import("@/pages/MangalDosha"));
const SadeSati2026      = lazy(() => import("@/pages/SadeSati2026"));
const Rashifal2026      = lazy(() => import("@/pages/Rashifal2026"));
const GrahDashaCalculator = lazy(() => import("@/pages/GrahDashaCalculator"));
const KundliReport        = lazy(() => import("@/pages/KundliReport"));
const CareerAstrology   = lazy(() => import("@/pages/CareerAstrology"));
const StudentSuccess    = lazy(() => import("@/pages/StudentSuccess"));
const MarriageMuhurat2026 = lazy(() => import("@/pages/MarriageMuhurat2026"));
const BabyNames         = lazy(() => import("@/pages/BabyNames"));
const GemstoneGuide     = lazy(() => import("@/pages/GemstoneGuide"));
const MeshRashi2026     = lazy(() => import("@/pages/MeshRashi2026"));
const GaneshPujaVidhi  = lazy(() => import("@/pages/GaneshPujaVidhi"));
const ShivPujaVidhi    = lazy(() => import("@/pages/ShivPujaVidhi"));
const LakshmiPujaVidhi = lazy(() => import("@/pages/LakshmiPujaVidhi"));
const KaalSarpDosh     = lazy(() => import("@/pages/KaalSarpDosh"));
const MeshRashiToday   = lazy(() => import("@/pages/MeshRashiToday"));
const VrisabhRashiToday    = lazy(() => import("@/pages/VrisabhRashiToday"));
const PitraDosha           = lazy(() => import("@/pages/PitraDosha"));
const Ekadashi2026         = lazy(() => import("@/pages/Ekadashi2026"));
const NavagrahaMantra      = lazy(() => import("@/pages/NavagrahaMantra"));
const SankashtiChaturthi2026 = lazy(() => import("@/pages/SankashtiChaturthi2026"));
const PradoshVrat2026      = lazy(() => import("@/pages/PradoshVrat2026"));
const Plans                = lazy(() => import("@/pages/Plans"));
const JoinPage             = lazy(() => import("@/pages/JoinPage"));
const LuckyNumber          = lazy(() => import("@/pages/LuckyNumber"));
const CelebrityKundli      = lazy(() => import("@/pages/CelebrityKundli"));
const BirthPersonality     = lazy(() => import("@/pages/BirthPersonality"));
const Prediction2026       = lazy(() => import("@/pages/Prediction2026"));
const SankaTaranChallenge  = lazy(() => import("@/pages/SankaTaranChallenge"));
const Notifications        = lazy(() => import("@/pages/Notifications"));

// Minimal fallback — matches body bg, invisible to user
function PageFallback() {
  return (
    <div style={{ minHeight: "100dvh", background: "#fff8f0" }} />
  );
}

const queryClient = new QueryClient();

function Router() {
  const [location] = useLocation();

  // Centralised SEO injection — fires on every route change.
  // Individual page-level document.title calls still win (they run after mount).
  useEffect(() => {
    const meta = getRouteMeta(location);

    // Title
    document.title = meta.title;

    // Meta description — update existing tag created in index.html
    const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descEl) descEl.content = meta.description;

    // OG / Twitter titles + descriptions (nice to have for in-page shares)
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    const ogDesc  = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    const twTitle = document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]');
    const twDesc  = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
    if (ogTitle) ogTitle.content = meta.title;
    if (ogDesc)  ogDesc.content  = meta.description;
    if (twTitle) twTitle.content = meta.title;
    if (twDesc)  twDesc.content  = meta.description;

    // Canonical — update existing tag from index.html
    const canonEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonEl) canonEl.href = getCanonical(location);
  }, [location]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        style={{ minHeight: "100dvh" }}
      >
    <Suspense fallback={<PageFallback />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/horoscope" component={Horoscope} />
        <Route path="/panchang" component={Panchang} />
        <Route path="/rashifal" component={Rashifal} />
        <Route path="/upay" component={Upay} />
        <Route path="/login" component={Login} />
        <Route path="/profile" component={Profile} />
        <Route path="/wallet" component={Wallet} />
        <Route path="/gyan" component={Gyan} />
        <Route path="/ai-acharya-voice" component={AiAcharyaVoice} />
        <Route path="/about" component={About} />
        <Route path="/refer" component={Refer} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/personalized" component={Personalized} />
        <Route path="/content-calendar" component={ContentCalendar} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/matching" component={Matching} />
        <Route path="/numerology" component={Numerology} />
        <Route path="/puja-akashvani" component={PujaAkashvani} />
        <Route path="/consult" component={Consult} />
        <Route path="/experts" component={Experts} />
        <Route path="/tarot" component={Tarot} />
        <Route path="/palmistry" component={Palmistry} />
        <Route path="/vastu" component={Vastu} />
        <Route path="/free-kundli" component={FreeKundli} />
        <Route path="/love-calculator" component={LoveCalculator} />
        <Route path="/festival-calendar" component={FestivalCalendar} />
        <Route path="/muhurat" component={MuhuratFinder} />
        <Route path="/gemstone" component={GemstoneRecommender} />
        <Route path="/wa-content" component={WaContent} />
        <Route path="/aaj-ka-rashifal" component={AajKaRashifal} />
        <Route path="/kundali-milaan" component={KundaliMilaan} />
        <Route path="/mangal-dosha" component={MangalDosha} />
        <Route path="/sade-sati-2026" component={SadeSati2026} />
        <Route path="/rashifal-2026" component={Rashifal2026} />
        <Route path="/mesh-rashi-2026" component={MeshRashi2026} />
        <Route path="/mesh-rashi-today" component={MeshRashiToday} />
        <Route path="/vrishabh-rashi-today" component={VrisabhRashiToday} />
        <Route path="/ganesh-puja-vidhi" component={GaneshPujaVidhi} />
        <Route path="/shiv-puja-vidhi" component={ShivPujaVidhi} />
        <Route path="/lakshmi-puja-vidhi" component={LakshmiPujaVidhi} />
        <Route path="/kaal-sarp-dosh" component={KaalSarpDosh} />
        <Route path="/pitra-dosha" component={PitraDosha} />
        <Route path="/ekadashi-2026" component={Ekadashi2026} />
        <Route path="/navagraha-mantra" component={NavagrahaMantra} />
        <Route path="/sankashti-chaturthi-2026" component={SankashtiChaturthi2026} />
        <Route path="/pradosh-vrat-2026" component={PradoshVrat2026} />
        <Route path="/grah-dasha-calculator" component={GrahDashaCalculator} />
        <Route path="/kundli-report" component={KundliReport} />
        <Route path="/plans" component={Plans} />
        <Route path="/join/:code" component={JoinPage} />
        <Route path="/lucky-number" component={LuckyNumber} />
        <Route path="/celebrity-kundli" component={CelebrityKundli} />
        <Route path="/birth-personality" component={BirthPersonality} />
        <Route path="/prediction-2026" component={Prediction2026} />
        <Route path="/challenge" component={SankaTaranChallenge} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/career-astrology" component={CareerAstrology} />
        <Route path="/student-success" component={StudentSuccess} />
        <Route path="/marriage-muhurat-2026" component={MarriageMuhurat2026} />
        <Route path="/baby-names" component={BabyNames} />
        <Route path="/gemstone-guide" component={GemstoneGuide} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  useDarkMode();
  useEffect(() => {}, []);

  return (
    <I18nextProvider i18n={i18n}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <a href="#main-content" className="skip-link">मुख्य सामग्री पर जाएं</a>
          <OfflineBanner />
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <div id="main-content" tabIndex={-1} style={{ outline: "none" }}>
              <Router />
            </div>
          </WouterRouter>
          <WelcomeOverlay />
          <PWAInstallBanner />
          <BackToTop />
          <StickyCallBar />
          <WhatsAppFAB />
          <WhatsAppOptIn />
          <NotifOptIn />
          <ExitIntent />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </I18nextProvider>
  );
}

export default App;
