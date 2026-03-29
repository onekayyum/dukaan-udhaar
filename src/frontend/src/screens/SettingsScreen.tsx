import { Database, Info, Shield, Smartphone } from "lucide-react";

export function SettingsScreen() {
  const year = new Date().getFullYear();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-primary px-4 pt-10 pb-6">
        <h1 className="text-xl font-bold text-primary-foreground">Settings</h1>
        <p className="text-sm text-primary-foreground/70">
          App information & preferences
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {/* App Info */}
        <div className="bg-card rounded-2xl shadow-card overflow-hidden">
          <div className="flex items-center gap-4 p-5">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shrink-0">
              <Smartphone size={28} className="text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Dukaan Udhaar</h2>
              <p className="text-sm text-muted-foreground">Version 1.0.0</p>
            </div>
          </div>
          <div className="border-t border-border px-5 py-3">
            <p className="text-sm text-muted-foreground">
              Fast and simple credit management for shop owners. Manage
              customers, products, and payments with ease.
            </p>
          </div>
        </div>

        {/* Data Storage */}
        <div className="bg-card rounded-2xl shadow-card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
            <Database size={18} className="text-primary" />
            <h3 className="font-semibold">Data Storage</h3>
          </div>
          <div className="px-5 py-4 space-y-3">
            <div className="flex items-start gap-3">
              <Shield size={16} className="text-green-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Stored on ICP Blockchain</p>
                <p className="text-xs text-muted-foreground">
                  Your data is securely stored on the Internet Computer Protocol
                  blockchain. No central server, no data loss.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Database size={16} className="text-blue-500 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Offline Support</p>
                <p className="text-xs text-muted-foreground">
                  Data is cached locally for fast offline access. Auto-syncs
                  when connection is available.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="bg-card rounded-2xl shadow-card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
            <Info size={18} className="text-primary" />
            <h3 className="font-semibold">About</h3>
          </div>
          <div className="px-5 py-4">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Customer udhaar (credit) tracking</li>
              <li>✓ Barcode product scanning</li>
              <li>✓ Payment recording & history</li>
              <li>✓ Inventory management</li>
              <li>✓ Reminder suggestions</li>
              <li>✓ Blockchain-secured data</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-4 py-4 text-center">
        <p className="text-xs text-muted-foreground">
          © {year}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
