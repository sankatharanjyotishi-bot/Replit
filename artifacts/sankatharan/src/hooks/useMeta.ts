import { useEffect } from "react";

const DEFAULT_TITLE = "मुफ्त कुंडली • राशिफल • AI आचार्य — Sankatharan | Hindi Jyotish";
const DEFAULT_DESC  = "Free जन्म कुंडली बनाएं • आज का राशिफल देखें • AI आचार्य से हिंदी में बात करें। 50,000+ users। 24/7 free।";
const BASE_URL      = "https://www.sankatharan.in";

function setCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

export function useMeta(title: string, description?: string, canonicalPath?: string) {
  useEffect(() => {
    document.title = title;
    const desc    = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    const ogDesc  = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    const ogUrl   = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    const twTitle = document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]');
    const twDesc  = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
    const d = description ?? DEFAULT_DESC;
    if (desc)    desc.content    = d;
    if (ogTitle) ogTitle.content = title;
    if (ogDesc)  ogDesc.content  = d;
    if (twTitle) twTitle.content = title;
    if (twDesc)  twDesc.content  = d;
    const path = canonicalPath ?? window.location.pathname;
    const canonical = `${BASE_URL}${path === "/" ? "/" : path.replace(/\/$/, "")}`;
    setCanonical(canonical);
    if (ogUrl) ogUrl.content = canonical;
    return () => {
      document.title = DEFAULT_TITLE;
      if (desc)    desc.content    = DEFAULT_DESC;
      if (ogTitle) ogTitle.content = DEFAULT_TITLE;
      if (ogDesc)  ogDesc.content  = DEFAULT_DESC;
      if (twTitle) twTitle.content = DEFAULT_TITLE;
      if (twDesc)  twDesc.content  = DEFAULT_DESC;
      setCanonical(`${BASE_URL}/`);
      if (ogUrl) ogUrl.content = `${BASE_URL}/`;
    };
  }, [title, description, canonicalPath]);
}
