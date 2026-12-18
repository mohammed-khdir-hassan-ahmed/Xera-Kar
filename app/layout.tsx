import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { ClerkProvider } from "@clerk/nextjs";
import { fontSirwan } from "@/public/fonts";
import { DirectionProvider } from "@/components/ui/direction";
import { Toaster } from "@/components/ui/sonner";
import { BlockedGate } from "@/components/shared/blocked-gate";
import { KurdishValidityProvider } from "@/components/shared/kurdish-validity";
import { ScrollToTop } from "@/components/shared/scroll-to-top";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { TopProgressBar } from "@/components/shared/top-progress-bar";
import { kuLocalization } from "@/lib/clerk-localization";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} | ناردنی تەکنیکار و خزمەتگوزاریی مەیدانیی دەستبەجێ`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_TAGLINE,
  applicationName: APP_NAME,
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: ["/icon.png"],
    apple: [{ url: "/apple-icon.png", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#2952CC",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ckb" dir="rtl" data-scroll-behavior="smooth" suppressHydrationWarning className={`${fontSirwan.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ClerkProvider
          localization={kuLocalization}
          signInUrl="/login"
          signUpUrl="/register"
          signInFallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/onboarding"
          appearance={{
            cssLayerName: "clerk",
            variables: {
              colorPrimary: "#2952CC",
              colorForeground: "#0A192F",
              colorMutedForeground: "#64748b",
              colorBackground: "#ffffff",
              colorInput: "#f8fafc",
              colorInputForeground: "#0A192F",
              colorBorder: "#e2e8f0",
              colorRing: "#2952CC",
              borderRadius: "0.75rem",
              fontFamily: "var(--font-sirwan), ui-sans-serif, system-ui, sans-serif",
              fontSize: "0.95rem",
            },
          }}
        >
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <DirectionProvider dir="rtl">
              <Suspense fallback={null}>
                <TopProgressBar />
                <BlockedGate />
              </Suspense>
              <KurdishValidityProvider />
              {children}
              <ScrollToTop />
              <Toaster position="top-center" dir="rtl" richColors closeButton />
            </DirectionProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
