import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, Wallet, Receipt, MessageCircle, Phone, Home as HomeIcon, Calendar, Leaf, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [activeTab, setActiveTab] = useState("home");
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-4");
          }
        });
      },
      { threshold: 0.1 }
    );

    sectionRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  const addToRefs = (el: HTMLElement | null) => {
    if (el && !sectionRefs.current.includes(el)) {
      sectionRefs.current.push(el);
    }
  };

  return (
    <div className="min-h-screen bg-background w-full flex justify-center pb-20">
      <div className="w-full max-w-lg bg-background shadow-xl relative overflow-hidden">
        
        {/* 1. Sticky Header */}
        <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white hindi-title text-xl shadow-md">
              ॐ
            </div>
            <div>
              <h1 className="hindi-title text-xl font-bold text-primary leading-none">संकटहरण</h1>
              <span className="text-[10px] uppercase text-secondary font-bold tracking-widest">Sankatharan</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-primary">
            <Search className="w-5 h-5 cursor-pointer" data-testid="icon-search" />
            <div className="relative">
              <Bell className="w-5 h-5 cursor-pointer" data-testid="icon-bell" />
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">3</span>
            </div>
            <Wallet className="w-5 h-5 cursor-pointer" data-testid="icon-wallet" />
            <Receipt className="w-5 h-5 cursor-pointer" data-testid="icon-receipt" />
          </div>
        </header>

        {/* 2. Animated Marquee Ticker */}
        <div className="bg-gradient-to-r from-[#b91c1c] via-[#ea580c] to-[#b91c1c] animate-shimmer-bg text-white py-1.5 overflow-hidden whitespace-nowrap">
          <div className="inline-block animate-marquee hindi-body text-xs font-medium">
            <span className="mx-4">🪔 पहली चैट बिल्कुल मुफ़्त!</span>|
            <span className="mx-4">✨ पहले रिचार्ज पर 100% कैशबैक</span>|
            <span className="mx-4">🔯 AI आचार्य से तुरंत पूजा मार्गदर्शन</span>|
            <span className="mx-4">🌙 आज का राहुकाल: 12:00 - 1:30 PM</span>|
            <span className="mx-4">💫 10,000+ ज्योतिषाचार्य उपलब्ध</span>
            <span className="mx-4">🪔 पहली चैट बिल्कुल मुफ़्त!</span>|
            <span className="mx-4">✨ पहले रिचार्ज पर 100% कैशबैक</span>|
            <span className="mx-4">🔯 AI आचार्य से तुरंत पूजा मार्गदर्शन</span>|
            <span className="mx-4">🌙 आज का राहुकाल: 12:00 - 1:30 PM</span>|
            <span className="mx-4">💫 10,000+ ज्योतिषाचार्य उपलब्ध</span>
          </div>
        </div>

        {/* 3. Hero Section */}
        <section ref={addToRefs} className="relative px-5 py-8 opacity-0 translate-y-4 transition-all duration-700 ease-out" style={{ background: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 35%, #dc2626 55%, #ea580c 80%, #f97316 100%)' }}>
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, white 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
          
          <div className="absolute top-4 right-4 hindi-title text-6xl text-white/80 animate-floatY" style={{ textShadow: '0 0 20px rgba(255,255,255,0.5)' }}>
            ॐ
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md rounded-full px-3 py-1 text-white text-xs hindi-body mb-4 border border-white/30">
              <span>🙏</span> नमस्ते! आपका स्वागत है
            </div>
            
            <h2 className="hindi-title text-3xl font-bold text-white mb-2 leading-tight">
              दिव्य मार्गदर्शन अब<br />आपकी मुट्ठी में
            </h2>
            <p className="hindi-body text-orange-100 text-sm mb-6 max-w-[280px]">
              1 लाख+ ज्योतिषाचार्यों से जुड़ें — ज्योतिष, कुंडली, पूजा, उपाय
            </p>

            <div className="flex gap-3 mb-8">
              <Button className="bg-white text-primary hover:bg-orange-50 rounded-full font-bold hindi-body" data-testid="button-free-chat">
                <MessageCircle className="w-4 h-4 mr-2 text-orange-500" />
                पहली चैट Free!
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white/10 rounded-full hindi-body" data-testid="button-call">
                <Phone className="w-4 h-4 mr-2" />
                कॉल करें
              </Button>
            </div>

            <div className="flex gap-2">
              <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs flex items-center gap-1 font-medium">
                <span>⭐</span> 4.9 Rating
              </div>
              <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs flex items-center gap-1 font-medium hindi-body">
                <span>👥</span> 50L+ यूज़र
              </div>
              <div className="bg-white/20 backdrop-blur-md border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs flex items-center gap-1 font-medium">
                <span>🛡</span> Trusted
              </div>
            </div>
          </div>
        </section>

        {/* 4. Services Grid */}
        <section ref={addToRefs} className="px-4 py-6 opacity-0 translate-y-4 transition-all duration-700 delay-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="hindi-title font-bold text-primary text-lg">हमारी सेवाएं</h3>
            <span className="text-secondary text-sm font-semibold hindi-body cursor-pointer">सभी देखें →</span>
          </div>

          <div className="grid grid-cols-4 gap-3 mb-3">
            {[
              { name: "कुंडली", icon: "🔯", bg: "from-amber-300 to-yellow-500" },
              { name: "मिलान", icon: "💑", bg: "from-pink-400 to-rose-500" },
              { name: "राशिफल", icon: "♈", bg: "from-purple-400 to-indigo-500" },
              { name: "ज्योतिषी", icon: "🧘", bg: "from-emerald-400 to-teal-500" }
            ].map((service, i) => (
              <div key={i} className="flex flex-col items-center gap-2 cursor-pointer group" data-testid={`service-item-${i}`}>
                <div className="w-14 h-14 rounded-2xl bg-card shadow-sm border border-card-border flex items-center justify-center transition-transform group-hover:-translate-y-1 group-hover:shadow-md">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${service.bg} flex items-center justify-center text-xl`}>
                    {service.icon}
                  </div>
                </div>
                <span className="hindi-body text-xs font-semibold text-foreground">{service.name}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Card className="rounded-2xl border-card-border shadow-sm hover:shadow-md transition-all cursor-pointer group" data-testid="service-ai">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-lg shrink-0">
                  🪔
                </div>
                <div className="relative">
                  <span className="absolute -top-3 left-0 bg-gradient-to-r from-primary to-destructive text-[8px] text-white px-1.5 py-0.5 rounded-full font-bold">NEW</span>
                  <div className="hindi-body text-xs font-bold leading-tight mt-1 group-hover:text-primary transition-colors">AI आचार्य से<br/>त्वरित पूजा</div>
                </div>
              </CardContent>
            </Card>
            <Card className="rounded-2xl border-card-border shadow-sm hover:shadow-md transition-all cursor-pointer group" data-testid="service-pandit">
              <CardContent className="p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-lg shrink-0">
                  🙏
                </div>
                <div>
                  <div className="hindi-body text-xs font-bold leading-tight group-hover:text-primary transition-colors">पंडित जी<br/>बुक करें</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Decorative Divider */}
        <div className="w-full h-[1px] my-2" style={{ background: 'linear-gradient(90deg, transparent, #f97316, transparent)' }}></div>

        {/* 6. Cashback Offer Banner */}
        <section ref={addToRefs} className="px-4 py-6 opacity-0 translate-y-4 transition-all duration-700 delay-200">
          <div className="rounded-2xl bg-gradient-to-r from-[#7f1d1d] via-[#b91c1c] to-[#ea580c] p-4 relative overflow-hidden shadow-lg" data-testid="cashback-banner">
            <div className="absolute -right-4 -bottom-4 text-white/10 text-9xl font-black italic pointer-events-none">₹</div>
            <div className="relative z-10 flex justify-between items-center">
              <div>
                <span className="bg-yellow-400 text-yellow-900 text-[10px] font-black uppercase px-2 py-1 rounded-sm mb-2 inline-block">Special Offer</span>
                <h3 className="hindi-title text-white font-bold text-lg mb-1">पहले रिचार्ज पर 100% कैशबैक!</h3>
                <p className="hindi-body text-orange-200 text-xs mb-3">₹100 रिचार्ज करें और पाएं ₹100 वापस</p>
                <div className="flex items-center gap-4 text-white">
                  <span className="text-yellow-300 text-[10px] font-bold">⏰ सीमित समय का ऑफर</span>
                  <span className="hindi-body text-xs font-bold border-b border-white pb-0.5 cursor-pointer">अभी रिचार्ज करें →</span>
                </div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl p-2 text-center shrink-0">
                <div className="text-white text-xs font-bold mb-1">₹100</div>
                <div className="bg-white text-primary text-[8px] font-black px-1 py-0.5 rounded uppercase">CASHBACK</div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Panchang Section */}
        <section ref={addToRefs} className="px-4 py-4 opacity-0 translate-y-4 transition-all duration-700 delay-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="hindi-title font-bold text-primary text-lg">📅 आज का पंचांग</h3>
            <span className="text-secondary text-sm font-semibold hindi-body cursor-pointer">विस्तार से →</span>
          </div>

          <Card className="rounded-2xl border-card-border overflow-hidden shadow-sm" data-testid="panchang-card">
            <div className="bg-orange-50 px-4 py-3 flex justify-between items-center border-b border-orange-100">
              <div>
                <span className="text-[10px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded text-primary mb-1 inline-block">TODAY</span>
                <div className="hindi-title font-bold text-sm text-foreground">ज्येष्ठ शुक्ल तृतीया, वि. सं. २०८२</div>
              </div>
              <div className="text-right">
                <div className="text-secondary font-bold text-xs">15 May 2026</div>
                <div className="hindi-body text-secondary text-xs font-medium">गुरुवार</div>
              </div>
            </div>
            <CardContent className="p-0">
              <div className="flex flex-col">
                <div className="flex justify-between px-4 py-2.5 border-b border-border hindi-body text-sm">
                  <span className="text-muted-foreground">🌅 सूर्योदय</span>
                  <span className="font-semibold text-foreground">05:30 AM</span>
                </div>
                <div className="flex justify-between px-4 py-2.5 border-b border-border hindi-body text-sm">
                  <span className="text-muted-foreground">🌇 सूर्यास्त</span>
                  <span className="font-semibold text-foreground">07:15 PM</span>
                </div>
                <div className="flex justify-between px-4 py-2.5 border-b border-border hindi-body text-sm">
                  <span className="text-muted-foreground">🌙 नक्षत्र</span>
                  <span className="font-semibold text-foreground">रोहिणी</span>
                </div>
                <div className="flex justify-between px-4 py-2.5 border-b border-border hindi-body text-sm">
                  <span className="text-muted-foreground">🪐 योग</span>
                  <span className="font-semibold text-foreground">सौभाग्य</span>
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-border">
                <div className="p-3 bg-green-50/50">
                  <div className="text-green-600 text-xs font-bold mb-1">✦ शुभ मुहूर्त</div>
                  <div className="text-foreground font-semibold text-xs">07:15-08:45 AM</div>
                  <div className="hindi-body text-muted-foreground text-[10px] mt-0.5">"अमृत काल"</div>
                </div>
                <div className="p-3 bg-red-50/50">
                  <div className="text-red-600 text-xs font-bold mb-1">⚠ राहुकाल</div>
                  <div className="text-foreground font-semibold text-xs">12:00-01:30 PM</div>
                  <div className="hindi-body text-muted-foreground text-[10px] mt-0.5">"बचें इस समय"</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 8. Zodiac Scroll */}
        <section ref={addToRefs} className="py-6 opacity-0 translate-y-4 transition-all duration-700 delay-300">
          <div className="px-4 flex justify-between items-center mb-4">
            <h3 className="hindi-title font-bold text-primary text-lg">♈ राशिफल</h3>
            <span className="text-secondary text-sm font-semibold hindi-body cursor-pointer">सभी →</span>
          </div>

          <div className="flex gap-3 px-4 overflow-x-auto hide-scrollbar pb-2" data-testid="zodiac-scroll">
            {[
              { icon: "♈", name: "मेष", selected: true },
              { icon: "♉", name: "वृषभ" },
              { icon: "♊", name: "मिथुन" },
              { icon: "♋", name: "कर्क" },
              { icon: "♌", name: "सिंह" },
              { icon: "♍", name: "कन्या" },
              { icon: "♎", name: "तुला" },
              { icon: "♏", name: "वृश्चिक" },
              { icon: "♐", name: "धनु" },
              { icon: "♑", name: "मकर" },
              { icon: "♒", name: "कुम्भ" },
              { icon: "♓", name: "मीन" }
            ].map((zodiac, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group" data-testid={`zodiac-${i}`}>
                <div className={`w-14 h-14 rounded-2xl bg-card flex items-center justify-center text-2xl shadow-sm transition-transform group-hover:-translate-y-1 ${zodiac.selected ? 'border-2 border-red-600' : 'border border-card-border'}`}>
                  {zodiac.icon}
                </div>
                <span className={`hindi-body text-xs font-semibold ${zodiac.selected ? 'text-red-700' : 'text-foreground'}`}>{zodiac.name}</span>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Astrologers Section */}
        <section ref={addToRefs} className="px-4 py-4 opacity-0 translate-y-4 transition-all duration-700 delay-400">
          <div className="flex justify-between items-center mb-4">
            <h3 className="hindi-title font-bold text-primary text-lg">शीर्ष ज्योतिषाचार्य</h3>
            <span className="text-secondary text-sm font-semibold hindi-body cursor-pointer">सभी देखें →</span>
          </div>

          <div className="flex flex-col gap-4">
            {/* Card 1 */}
            <Card className="rounded-2xl border-card-border shadow-sm hover:shadow-md transition-all group" data-testid="astrologer-1">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-200 to-amber-400 flex items-center justify-center text-3xl">🧙</div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse-shadow"></div>
                  </div>
                  <div className="flex-1">
                    <h4 className="hindi-title font-bold text-foreground text-base">पं. राजेश शर्मा</h4>
                    <p className="hindi-body text-xs text-muted-foreground mb-1">वैदिक ज्योतिष • 18 वर्ष | ★★★★★ (4.9) • 12.4K sessions</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-bold text-muted-foreground line-through">₹25/min</span>
                      <span className="text-sm font-bold text-destructive">₹15/min</span>
                    </div>
                    <div className="flex gap-1 mb-3">
                      {['कुंडली', 'विवाह', 'करियर'].map((tag, i) => (
                        <span key={i} className="hindi-body text-[10px] bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-gradient-to-r from-primary to-destructive text-white rounded-full text-xs font-semibold hindi-body h-8">चैट करें</Button>
                      <Button size="sm" variant="outline" className="flex-1 border-destructive text-destructive rounded-full text-xs font-semibold hindi-body h-8">कॉल करें</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card 2 */}
            <Card className="rounded-2xl border-card-border shadow-sm hover:shadow-md transition-all group" data-testid="astrologer-2">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-200 to-rose-400 flex items-center justify-center text-3xl">🧝‍♀️</div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse-shadow"></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="hindi-title font-bold text-foreground text-base">आचार्या सुनीता देवी</h4>
                      <span className="text-[9px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded">Popular</span>
                    </div>
                    <p className="hindi-body text-xs text-muted-foreground mb-1 mt-0.5">नुमेरोलॉजी • 12 वर्ष | ★★★★★ (4.8) • 8.2K sessions</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-foreground">₹20/min</span>
                    </div>
                    <div className="flex gap-1 mb-3">
                      {['अंक ज्योतिष', 'वास्तु', 'रत्न'].map((tag, i) => (
                        <span key={i} className="hindi-body text-[10px] bg-pink-50 text-pink-700 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-gradient-to-r from-primary to-destructive text-white rounded-full text-xs font-semibold hindi-body h-8">चैट करें</Button>
                      <Button size="sm" variant="outline" className="flex-1 border-destructive text-destructive rounded-full text-xs font-semibold hindi-body h-8">कॉल करें</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card 3 */}
            <Card className="rounded-2xl border-card-border shadow-sm hover:shadow-md transition-all group" data-testid="astrologer-3">
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-200 to-emerald-400 flex items-center justify-center text-3xl">👳</div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="flex-1">
                     <div className="flex justify-between items-start">
                      <h4 className="hindi-title font-bold text-foreground text-base">पं. विनोद त्रिपाठी</h4>
                      <span className="text-[9px] bg-yellow-100 text-yellow-800 font-bold px-1.5 py-0.5 rounded">Busy</span>
                    </div>
                    <p className="hindi-body text-xs text-muted-foreground mb-1 mt-0.5">तंत्र-मंत्र • 25 वर्ष | ★★★★☆ (4.7) • 20K sessions</p>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-foreground">₹30/min</span>
                    </div>
                    <div className="flex gap-1 mb-3">
                      {['उपाय', 'मंत्र', 'पूजा'].map((tag, i) => (
                        <span key={i} className="hindi-body text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">{tag}</span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-gradient-to-r from-primary to-destructive text-white rounded-full text-xs font-semibold hindi-body h-8 opacity-60">व्यस्त</Button>
                      <Button size="sm" className="flex-1 bg-gradient-to-r from-orange-400 to-orange-600 text-white rounded-full text-xs font-semibold hindi-body h-8">नोटिफाई करें</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 10. Remedies Scroll */}
        <section ref={addToRefs} className="py-6 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="px-4 flex justify-between items-center mb-4">
            <h3 className="hindi-title font-bold text-primary text-lg">आज के उपाय</h3>
            <span className="text-secondary text-sm font-semibold hindi-body cursor-pointer">और देखें →</span>
          </div>

          <div className="flex gap-4 px-4 overflow-x-auto hide-scrollbar pb-2" data-testid="remedies-scroll">
            {[
              { title: "धन प्राप्ति उपाय", subtitle: "शुक्रवार का विशेष उपाय", icon: "💛", badge: "लक्ष्मी उपाय", badgeColor: "bg-yellow-100 text-yellow-800" },
              { title: "प्रेम संबंध उपाय", subtitle: "वीनस की कृपा पाएं", icon: "❤️", badge: "शुक्र उपाय", badgeColor: "bg-pink-100 text-pink-800" },
              { title: "करियर सफलता", subtitle: "शनि के उपाय", icon: "🏆", badge: "शनि उपाय", badgeColor: "bg-blue-100 text-blue-800" },
              { title: "स्वास्थ्य उपाय", subtitle: "सूर्य की कृपा से", icon: "🏥", badge: "सूर्य उपाय", badgeColor: "bg-green-100 text-green-800" }
            ].map((remedy, i) => (
              <Card key={i} className="w-44 shrink-0 rounded-2xl border-card-border shadow-sm group cursor-pointer hover:-translate-y-1 transition-transform" data-testid={`remedy-${i}`}>
                <CardContent className="p-3">
                  <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded inline-block mb-2 ${remedy.badgeColor} hindi-body`}>{remedy.badge}</div>
                  <div className="text-2xl mb-1">{remedy.icon}</div>
                  <h4 className="hindi-title font-bold text-sm text-foreground mb-1 leading-tight">{remedy.title}</h4>
                  <p className="hindi-body text-xs text-muted-foreground">{remedy.subtitle}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* 11. AI Acharya Banner */}
        <section ref={addToRefs} className="px-4 py-6 mb-4 opacity-0 translate-y-4 transition-all duration-700 delay-500">
          <div className="rounded-2xl bg-gradient-to-br from-orange-50 via-[#fef3c7] to-yellow-100 p-5 relative overflow-hidden shadow-sm border border-orange-100">
            <div className="absolute -right-8 -top-8 text-8xl opacity-[0.03] pointer-events-none">🪔</div>
            <div className="relative z-10">
              <span className="bg-gradient-to-r from-primary to-destructive text-white text-[10px] font-bold px-2 py-0.5 rounded-full mb-3 inline-block">AI Powered</span>
              <h3 className="hindi-title text-foreground font-bold text-xl mb-2">AI आचार्य से पूजा मार्गदर्शन</h3>
              <p className="hindi-body text-muted-foreground text-sm mb-4">आपके ग्रहों के अनुसार व्यक्तिगत पूजा विधि और मंत्रों का लाइव मार्गदर्शन।</p>
              <div className="flex gap-3">
                <Button className="flex-1 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold hindi-body shadow-md">
                  🪔 पूजा शुरू करें
                </Button>
                <Button variant="outline" className="flex-1 border-primary text-primary hover:bg-orange-50 rounded-xl font-semibold hindi-body">
                  पंडित बुक करें
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* 12. Bottom Navigation Bar */}
        <nav className="fixed bottom-0 w-full max-w-lg bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] px-2 py-2 pb-safe z-50">
          <div className="flex justify-between items-center">
            {[
              { id: "home", label: "होम", icon: HomeIcon },
              { id: "chat", label: "चैट", icon: MessageCircle },
              { id: "call", label: "कॉल", icon: Phone },
              { id: "panchang", label: "पंचांग", icon: Calendar },
              { id: "remedies", label: "उपाय", icon: Leaf },
              { id: "profile", label: "प्रोफाइल", icon: User }
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <div 
                  key={item.id} 
                  className={`flex flex-col items-center justify-center w-14 h-12 rounded-xl cursor-pointer transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                  onClick={() => setActiveTab(item.id)}
                  data-testid={`nav-${item.id}`}
                >
                  <div className={`flex flex-col items-center justify-center w-full h-full rounded-xl ${isActive ? 'bg-primary/10' : ''}`}>
                    <Icon className={`w-5 h-5 mb-1 ${isActive ? 'text-primary' : ''}`} />
                    <span className={`text-[10px] hindi-body ${isActive ? 'font-bold' : 'font-medium'}`}>{item.label}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </nav>

      </div>
    </div>
  );
}
