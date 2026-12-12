"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { BrowserRouter } from "react-router-dom";
import App from "@/tex/App";
import { AuthProvider } from "@/tex/features/auth/AuthContext";
import { I18nProvider } from "@/tex/shared/i18n";
import { ThemeProvider } from "@/tex/shared/theme";
import "@/tex/index.css";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 1500 } },
});

export default function TexApp({ locale }: { locale: string }) {
  const basename = locale === "fa" ? "/" : `/${locale}`;
  return (
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={basename}>
          <ThemeProvider>
            <I18nProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </I18nProvider>
          </ThemeProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>
  );
}