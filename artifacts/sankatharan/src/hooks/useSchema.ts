import { useEffect } from "react";

/**
 * Injects a JSON-LD <script> into <head> for the current page and removes it
 * on unmount. Pass any valid Schema.org object (or array of objects).
 *
 * Usage:
 *   useSchema({ "@context":"https://schema.org", "@type":"WebPage", ... })
 */
export function useSchema(schema: object | object[]) {
  useEffect(() => {
    const tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.setAttribute("data-page-schema", "true");
    tag.textContent = JSON.stringify(Array.isArray(schema) ? schema : schema);
    document.head.appendChild(tag);
    return () => {
      document.head.removeChild(tag);
    };
    // Stringify so the dep array is stable across re-renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(schema)]);
}
