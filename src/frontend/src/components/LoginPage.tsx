import { Button } from "@/components/ui/button";
import {
  Loader2,
  PiggyBank,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const FEATURES = [
  { icon: <TrendingUp size={20} />, label: "تتبع المداخيل", color: "income" },
  {
    icon: <ShoppingCart size={20} />,
    label: "المصاريف اليومية",
    color: "expense",
  },
  { icon: <PiggyBank size={20} />, label: "أهداف الادخار", color: "savings" },
  { icon: <Wallet size={20} />, label: "تقارير مفصلة", color: "income" },
];

export function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-center p-6"
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl income-bg income-border border-2 flex items-center justify-center">
            <span className="text-4xl">💰</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-foreground mb-2">
          ميزانية الأسرة
        </h1>
        <p className="text-muted-foreground text-center mb-10 text-sm">
          تحكم في مصاريفك وادخاراتك بكل سهولة
        </p>

        {/* Feature Cards */}
        <div className="grid grid-cols-2 gap-3 mb-10">
          {FEATURES.map((item) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card rounded-xl p-4 flex flex-col items-center gap-2"
            >
              <div
                className={`${item.color}-bg ${item.color}-text p-2 rounded-lg`}
              >
                {item.icon}
              </div>
              <span className="text-xs text-muted-foreground text-center">
                {item.label}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Login Button */}
        <Button
          onClick={login}
          disabled={isLoggingIn}
          className="w-full h-14 text-lg font-bold rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="login.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="ml-2 h-5 w-5 animate-spin" /> جارٍ تسجيل
              الدخول...
            </>
          ) : (
            "تسجيل الدخول"
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center mt-4">
          سيتم تسجيل دخولك عبر Internet Identity بشكل آمن
        </p>
      </motion.div>

      {/* Footer */}
      <p className="absolute bottom-6 text-xs text-muted-foreground text-center">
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
    </div>
  );
}
