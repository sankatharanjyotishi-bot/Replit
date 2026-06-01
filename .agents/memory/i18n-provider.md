---
name: react-i18next v17 – I18nextProvider required
description: react-i18next v17 with React 19 requires an explicit I18nextProvider wrapper; the global i18next instance alone is not sufficient.
---

## Rule
When using `react-i18next` v17 in a React 19 app, always wrap the component tree in `<I18nextProvider i18n={i18n}>` in `App.tsx`, in addition to calling `i18next.use(initReactI18next).init(...)` in the i18n module.

**Why:** Without the provider, `useTranslation()` cannot find the React context and throws "Invalid hook call" errors in React 19, even though the global i18next instance is properly initialized.

**How to apply:**
```tsx
// App.tsx
import { I18nextProvider } from "react-i18next";
import i18n from "@/i18n";

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      {/* rest of providers */}
    </I18nextProvider>
  );
}
```
