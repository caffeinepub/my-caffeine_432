import { Toaster } from "@/components/ui/sonner";
import { Loader2, LogOut, User } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { BottomNav, type Page } from "./components/BottomNav";
import { LoginPage } from "./components/LoginPage";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { Dashboard } from "./pages/Dashboard";
import { Reports } from "./pages/Reports";
import { Savings } from "./pages/Savings";
import { Transactions } from "./pages/Transactions";

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl income-bg income-border border-2 flex items-center justify-center">
          <span className="text-3xl">💰</span>
        </div>
        <Loader2 className="h-6 w-6 animate-spin income-text" />
      </div>
    </div>
  );
}

const PAGE_COMPONENTS: Record<Page, React.ComponentType> = {
  dashboard: Dashboard,
  transactions: Transactions,
  reports: Reports,
  savings: Savings,
};

export default function App() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const [page, setPage] = useState<Page>("dashboard");

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.setAttribute("dir", "rtl");
    document.title = "ميزانية الأسرة";
  }, []);

  if (isInitializing) return <LoadingScreen />;

  if (!identity) return <LoginPage />;

  const PageComponent = PAGE_COMPONENTS[page];

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <span className="font-bold text-base">ميزانية الأسرة</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-card rounded-full px-3 py-1.5">
              <User size={14} className="text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {identity.getPrincipal().toString().slice(0, 8)}...
              </span>
            </div>
            <button
              type="button"
              onClick={clear}
              className="p-2 rounded-full hover:bg-accent transition-colors"
              title="تسجيل الخروج"
              data-ocid="app.close_button"
            >
              <LogOut size={16} className="text-muted-foreground" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-lg mx-auto px-4 pt-4 nav-safe-bottom">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <PageComponent />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <BottomNav page={page} onPageChange={setPage} />

      {/* Footer */}
      <footer className="max-w-lg mx-auto px-4 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. صُنع بـ ❤️ باستخدام{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="income-text hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      <Toaster position="top-center" richColors />
    </div>
  );
}
