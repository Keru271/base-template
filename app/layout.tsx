import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { getStorefrontTheme } from '@/lib/api';
import { StoreProvider } from '@/context/StoreContext';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AnnouncementBar } from '@/components/theme/AnnouncementBar';
import { EntranceModal } from '@/components/theme/EntranceModal';
import { Header } from '@/components/theme/Header';
import { Footer } from '@/components/theme/Footer';
import { CartDrawer } from '@/components/theme/CartDrawer';
import { AiShoppingAssistant } from '@/components/ai/AiShoppingAssistant';
import { PageViewTracker } from '@/components/analytics/PageViewTracker';
import { CookieConsentBanner } from '@/components/theme/CookieConsentBanner';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export async function generateMetadata(): Promise<Metadata> {
  const themeData = await getStorefrontTheme();
  const store = themeData.store;
  return {
    title: {
      default: store?.name || 'Miordr Store',
      template: `%s | ${store?.name || 'Miordr Store'}`,
    },
    description: store?.description || 'Modern online storefront powered by Miordr.',
    icons: store?.favicon
      ? {
          icon: store.favicon,
          shortcut: store.favicon,
          apple: store.favicon,
        }
      : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const themeData = await getStorefrontTheme();
  const t = themeData.theme;

  const cssVars: Record<string, string> = {};
  if (t?.primaryColor) cssVars['--color-primary'] = t.primaryColor;
  if (t?.backgroundColor) cssVars['--color-bg'] = t.backgroundColor;
  if (t?.textColor) cssVars['--color-fg'] = t.textColor;
  if (t?.accentColor) cssVars['--color-accent'] = t.accentColor;

  return (
    <html lang="en" className={inter.variable} style={cssVars as React.CSSProperties}>
      <body className="min-h-screen flex flex-col antialiased">
        <StoreProvider themeData={themeData}>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <PageViewTracker />
                  <AnnouncementBar />
                  <Header />
                  <main className="flex-1">{children}</main>
                  <Footer />
                  <CartDrawer />
                  <EntranceModal />
                  {themeData.store?.storefrontAiEnabled !== false && <AiShoppingAssistant />}
                  <CookieConsentBanner />
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
