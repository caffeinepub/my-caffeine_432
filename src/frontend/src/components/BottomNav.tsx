import { ArrowLeftRight, BarChart2, Home, PiggyBank } from "lucide-react";
import { motion } from "motion/react";

export type Page = "dashboard" | "transactions" | "reports" | "savings";

const NAV_ITEMS = [
  { id: "dashboard" as Page, label: "الرئيسية", icon: Home },
  { id: "transactions" as Page, label: "المعاملات", icon: ArrowLeftRight },
  { id: "reports" as Page, label: "التقارير", icon: BarChart2 },
  { id: "savings" as Page, label: "الادخار", icon: PiggyBank },
];

interface BottomNavProps {
  page: Page;
  onPageChange: (page: Page) => void;
}

export function BottomNav({ page, onPageChange }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-40"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      data-ocid="nav.panel"
    >
      <div className="flex items-center justify-around h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = page === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onPageChange(item.id)}
              className="flex flex-col items-center justify-center flex-1 h-full gap-0.5 relative"
              data-ocid={`nav.${item.id}.link`}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-b-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <Icon
                size={22}
                className={isActive ? "income-text" : "text-muted-foreground"}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <span
                className={`text-xs font-semibold transition-colors ${
                  isActive ? "income-text" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
