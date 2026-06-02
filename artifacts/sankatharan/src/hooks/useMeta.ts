import { useEffect } from "react";

const DEFAULT_TITLE = "संकटहरण — AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7";
const DEFAULT_DESC  = "AI पंडित जी से अभी बात करें — हिंदी में, मुफ्त, 24/7। कुंडली, राशिफल, पूजा, उपाय — सब हिंदी में।";

export function useMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title;
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    const ogDesc  = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    const twTitle = document.querySelector<HTMLMetaElement>('meta[name="twitter:title"]');
    const twDesc  = document.querySelector<HTMLMetaElement>('meta[name="twitter:description"]');
    const d = description ?? DEFAULT_DESC;
    if (desc)    desc.content    = d;
    if (ogTitle) ogTitle.content = title;
    if (ogDesc)  ogDesc.content  = d;
    if (twTitle) twTitle.content = title;
    if (twDesc)  twDesc.content  = d;
    return () => {
      document.title = DEFAULT_TITLE;
      if (desc)    desc.content    = DEFAULT_DESC;
      if (ogTitle) ogTitle.content = DEFAULT_TITLE;
      if (ogDesc)  ogDesc.content  = DEFAULT_DESC;
      if (twTitle) twTitle.content = DEFAULT_TITLE;
      if (twDesc)  twDesc.content  = DEFAULT_DESC;
    };
  }, [title, description]);
}
