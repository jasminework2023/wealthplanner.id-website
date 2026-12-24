import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { FinancialCalculator, CalculatorDetail, CALCULATOR_META, getKonsultasiUrl } from "./pages/FinancialCalculator";
import { saveFinancialPlan } from "./lib/financialPlans";
import { getAppLanguage, setAppLanguage, type AppLanguage } from "./lib/format";

const THEME_KEY = "wealthplanner-theme";

function readTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* Storage unavailable. */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function useLanguage(): AppLanguage {
  const [language, setLanguage] = React.useState(getAppLanguage());
  React.useEffect(() => {
    const update = () => setLanguage(getAppLanguage());
    window.addEventListener("wealthplanner:language-changed", update);
    return () => window.removeEventListener("wealthplanner:language-changed", update);
  }, []);
  return language;
}

function Shell({ children }: { children: React.ReactNode }) {
  const language = useLanguage();
  const isId = language === "id";
  const { pathname } = useLocation();
  const [theme, setTheme] = React.useState<"light" | "dark">(readTheme);

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* Storage unavailable. */
    }
  }, [theme]);

  React.useEffect(() => {
    const id = pathname.replace(/\//g, "");
    const meta = CALCULATOR_META.find((item) => item.id === id);
    document.title = meta ? `Kalkulator ${meta.title.replace(/^Kalkulator /, "")} | wealthplanner.id` : "Kalkulator Finansial Gratis | wealthplanner.id";
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="wpc-shell min-h-screen">
      <header className="wpc-topbar">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a href="/" className="wpc-brand" aria-label={isId ? "wealthplanner, ke halaman depan" : "wealthplanner home"}>
            <img className="wpc-brand-mark" src="/assets/brand/logo-mark.png" alt="" aria-hidden="true" width={44} height={20} />
            <span className="min-w-0">
              <b>wealthplanner</b>
              <small>{isId ? "Kalkulator finansial" : "Financial calculators"}</small>
            </span>
          </a>
          <nav className="flex items-center gap-2">
            <a href={getKonsultasiUrl()} className="wpc-nav-cta">{isId ? <>Konsultasi<span className="wpc-nav-long"> Asuransi</span></> : <><span className="wpc-nav-long">Insurance </span>Consultation</>}</a>
            <button
              type="button"
              className="wpc-icon-btn"
              onClick={() => setAppLanguage(isId ? "en" : "id")}
              aria-label={isId ? "Ganti ke bahasa Inggris" : "Switch to Indonesian"}
            >
              {isId ? "EN" : "ID"}
            </button>
            <button
              type="button"
              className="wpc-icon-btn"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={theme === "dark" ? (isId ? "Mode terang" : "Light mode") : (isId ? "Mode gelap" : "Dark mode")}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1120px] px-4 pb-16 pt-4 sm:px-6 lg:pt-6">{children}</main>
      <footer className="wpc-footer">
        {isId
          ? "Semua hasil adalah simulasi edukatif berdasarkan angka yang kamu isi, bukan penawaran produk."
          : "All results are educational estimates based on the numbers you enter, not a product offer."}
      </footer>
    </div>
  );
}

/** Judul halaman kalkulator. */
function PortalHero() {
  const isId = useLanguage() === "id";
  return (
    <section className="wpc-portal-hero">
      <div className="min-w-0">
        <p className="wpc-portal-eyebrow">{isId ? "Kalkulator Finansial by wealthplanner" : "Financial Calculator by wealthplanner"}</p>
        <h1 className="wpc-portal-title">{isId ? "Hitung Tujuan Finansialmu!" : "Calculate Your Financial Goals!"}</h1>
        <p className="wpc-portal-sub">
          {isId
            ? "Rumah, pendidikan anak, pensiun, sampai ibadah haji: hitung berapa dana yang kamu butuhkan dan berapa yang perlu disisihkan tiap bulan. Hasilnya bisa kamu unduh sebagai laporan PDF."
            : "Home, children's education, retirement, even Hajj: work out how much you need and how much to set aside each month. Download the result as a PDF report."}
        </p>
      </div>
    </section>
  );
}

function CalculatorRoute() {
  const navigate = useNavigate();
  const { id } = useParams();

  if (id && !CALCULATOR_META.some((item) => item.id === id)) return <Navigate to="/" replace />;

  const saveResult = (result: any) => {
    if (result?.plan) {
      saveFinancialPlan({
        calculatorId: result.id,
        type: result.plan.type,
        name: result.title,
        ...result.plan,
      });
    }
  };

  if (id) {
    return (
      <CalculatorDetail
        id={id}
        onBack={() => navigate("/")}
        onSaveResult={saveResult}
        onNavigate={(action: any) => {
          // "Lindungi Rencana" membuka Konsultasi Asuransi.
          if (action?.name === "protection") window.location.href = getKonsultasiUrl();
        }}
      />
    );
  }

  return (
    <>
      <PortalHero />
      <FinancialCalculator onOpen={(calculatorId) => navigate(`/${calculatorId}`)} />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/kalkulator">
      <Shell>
        <Routes>
          <Route path="/" element={<CalculatorRoute />} />
          <Route path="/:id" element={<CalculatorRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </BrowserRouter>
  );
}
