import { Toaster } from "@/components/ui/sonner";
import { Package, Settings, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Customer } from "./hooks/useQueries";
import { CustomerProfile } from "./screens/CustomerProfile";
import { HomeScreen } from "./screens/HomeScreen";
import { InventoryScreen } from "./screens/InventoryScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { TransactionHistory } from "./screens/TransactionHistory";

type Tab = "home" | "inventory" | "settings";
type Screen =
  | { type: "home" }
  | { type: "profile"; customer: Customer }
  | { type: "history"; customer: Customer };

export default function App() {
  const [tab, setTab] = useState<Tab>("home");
  const [screen, setScreen] = useState<Screen>({ type: "home" });

  function handleSelectCustomer(customer: Customer) {
    setScreen({ type: "profile", customer });
  }

  function handleViewHistory(customer: Customer) {
    setScreen({ type: "history", customer });
  }

  function handleBack() {
    if (screen.type === "history") {
      const s = screen as { type: "history"; customer: Customer };
      setScreen({ type: "profile", customer: s.customer });
    } else {
      setScreen({ type: "home" });
    }
  }

  const showBottomNav = screen.type === "home";

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "home", label: "Customers", icon: <Users size={22} /> },
    { id: "inventory", label: "Inventory", icon: <Package size={22} /> },
    { id: "settings", label: "Settings", icon: <Settings size={22} /> },
  ];

  function renderContent() {
    if (screen.type === "home") {
      if (tab === "inventory") return <InventoryScreen />;
      if (tab === "settings") return <SettingsScreen />;
      return <HomeScreen onSelectCustomer={handleSelectCustomer} />;
    }

    if (screen.type === "profile") {
      return (
        <CustomerProfile
          customer={screen.customer}
          onBack={handleBack}
          onViewHistory={handleViewHistory}
        />
      );
    }
    if (screen.type === "history") {
      return (
        <TransactionHistory customer={screen.customer} onBack={handleBack} />
      );
    }

    return <HomeScreen onSelectCustomer={handleSelectCustomer} />;
  }

  const screenKey =
    screen.type === "home"
      ? `home-${tab}`
      : screen.type === "profile"
        ? `profile-${screen.customer.id}`
        : `history-${screen.customer.id}`;

  return (
    <div className="min-h-screen bg-muted flex items-center justify-center">
      <div className="w-full max-w-[430px] h-screen max-h-[100dvh] bg-background flex flex-col relative overflow-hidden shadow-2xl">
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={screenKey}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute inset-0 overflow-hidden"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </main>

        {showBottomNav && (
          <nav
            className="shrink-0 bg-card border-t border-border flex items-center relative"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            {navItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                className={`flex-1 flex flex-col items-center gap-1 py-3 transition-colors ${
                  tab === item.id ? "text-primary" : "text-muted-foreground"
                }`}
                onClick={() => {
                  setTab(item.id);
                  setScreen({ type: "home" });
                }}
                data-ocid={`nav.${item.id}.tab`}
              >
                {item.icon}
                <span className="text-[10px] font-semibold">{item.label}</span>
                {tab === item.id && (
                  <span
                    className="absolute bottom-0 h-0.5 bg-primary transition-all"
                    style={{
                      width: `${100 / 3}%`,
                      left: `${idx * (100 / 3)}%`,
                    }}
                  />
                )}
              </button>
            ))}
          </nav>
        )}
      </div>
      <Toaster richColors position="top-center" />
    </div>
  );
}
