import { useEffect } from "react";
import { useDarkMode } from "@/hooks/useDarkMode";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import i18n from "@/i18n";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Horoscope from "@/pages/Horoscope";
import Panchang from "@/pages/Panchang";
import Login from "@/pages/Login";
import Profile from "@/pages/Profile";
import Rashifal from "@/pages/Rashifal";
import Upay from "@/pages/Upay";
import Wallet from "@/pages/Wallet";
import Gyan from "@/pages/Gyan";
import AiAcharyaVoice from "@/pages/AiAcharyaVoice";
import About from "@/pages/About";
import Refer from "@/pages/Refer";
import Privacy from "@/pages/Privacy";
import Terms from "@/pages/Terms";
import Personalized from "@/pages/Personalized";
import ContentCalendar from "@/pages/ContentCalendar";
import Dashboard from "@/pages/Dashboard";
import Matching from "@/pages/Matching";
import Numerology from "@/pages/Numerology";
import PujaAkashvani from "@/pages/PujaAkashvani";
import Tarot from "@/pages/Tarot";
import Palmistry from "@/pages/Palmistry";
import Vastu from "@/pages/Vastu";
import FreeKundli from "@/pages/FreeKundli";
import LoveCalculator from "@/pages/LoveCalculator";
import FestivalCalendar from "@/pages/FestivalCalendar";
import MuhuratFinder from "@/pages/MuhuratFinder";
import GemstoneRecommender from "@/pages/GemstoneRecommender";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import WelcomeOverlay from "@/components/WelcomeOverlay";
import BackToTop from "@/components/BackToTop";
import OfflineBanner from "@/components/OfflineBanner";

const queryClient = new QueryClient();

function Router() {
  return (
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
      <Route path="/tarot" component={Tarot} />
      <Route path="/palmistry" component={Palmistry} />
      <Route path="/vastu" component={Vastu} />
      <Route path="/free-kundli" component={FreeKundli} />
      <Route path="/love-calculator" component={LoveCalculator} />
      <Route path="/festival-calendar" component={FestivalCalendar} />
      <Route path="/muhurat" component={MuhuratFinder} />
      <Route path="/gemstone" component={GemstoneRecommender} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Dark mode: manual toggle via localStorage + OS preference fallback
  useDarkMode();
  // useEffect kept for any future App-level side effects
  useEffect(() => {}, []);

  return (
    <I18nextProvider i18n={i18n}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <OfflineBanner />
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <WelcomeOverlay />
          <PWAInstallBanner />
          <BackToTop />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
    </I18nextProvider>
  );
}

export default App;
