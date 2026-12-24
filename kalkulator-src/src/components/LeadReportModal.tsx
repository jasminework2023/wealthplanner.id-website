import React from "react";
import { Download, X, ShieldCheck } from "lucide-react";
import { buildReportPdf, reportFileName, type ReportData } from "../lib/report";

const NAME_KEY = "wpc_report_name";

function loadSavedName(): string {
  try { return localStorage.getItem(NAME_KEY) || ""; } catch { return ""; }
}

/** Unduh laporan PDF. PDF dibuat di browser; tidak ada data yang dikirim ke server. */
export function LeadReportModal({ open, onClose, getReport }: { open: boolean; onClose: () => void; getReport: () => ReportData }) {
  const [name, setName] = React.useState(loadSavedName);
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "working" | "done">("idle");

  React.useEffect(() => {
    if (!open) return;
    setStatus("idle");
    setError("");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "working") return;
    if (name.trim().length < 2) { setError("Isi nama kamu."); return; }
    setError("");
    setStatus("working");
    const lead = { name: name.trim() };
    try { localStorage.setItem(NAME_KEY, lead.name); } catch { /* abaikan */ }
    try {
      const report = getReport();
      const doc = await buildReportPdf(report, lead);
      const url = URL.createObjectURL(doc.output("blob"));
      const a = document.createElement("a");
      a.href = url; a.download = reportFileName(report, lead); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus("done");
    } catch {
      setStatus("idle");
      setError("Laporan gagal dibuat. Coba sekali lagi.");
    }
  };

  return (
    <div className="wpc-lead-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="wpc-lead-modal" role="dialog" aria-modal="true" aria-labelledby="wpc-lead-title">
        <button type="button" className="wpc-lead-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
        {status === "done" ? (
          <div className="wpc-lead-done">
            <ShieldCheck size={34} />
            <h3 id="wpc-lead-title">Laporanmu siap!</h3>
            <p>Laporan sudah diunduh ke perangkatmu.</p>
            <button type="button" className="wpc-lead-secondary" onClick={onClose}>Kembali ke hasil</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="wpc-lead-eyebrow">Unduh Laporan PDF</p>
            <h3 id="wpc-lead-title">Laporan ini untuk siapa?</h3>
            <p className="wpc-lead-sub">Laporan berisi ringkasan hitunganmu, data yang kamu isi, dan langkah berikutnya. PDF dibuat di perangkatmu, jadi datamu tidak dikirim ke mana pun.</p>
            <label htmlFor="lead-name" className="wpc-lead-field">
              <span>Nama</span>
              <input id="lead-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" />
              {error && <em role="alert">{error}</em>}
            </label>
            <button type="submit" className="wpc-lead-primary" disabled={status === "working"}>
              <Download size={16} /> {status === "working" ? "Menyiapkan laporan..." : "Unduh Laporan"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
