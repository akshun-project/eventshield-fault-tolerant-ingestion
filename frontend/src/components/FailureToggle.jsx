 import { useState } from "react";
import API from "../services/api";
import { AlertTriangle, ShieldCheck, DatabaseZap } from "lucide-react";

const FailureToggle = () => {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    try {
      const newState = !enabled;
      setLoading(true);

      await API.post("/toggle-failure", { enabled: newState });

      setEnabled(newState);
    } catch (err) {
      console.log("Toggle failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`rounded-2xl shadow-md p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5 border transition-all ${
        enabled
          ? "bg-red-50 border-red-200"
          : "bg-white border-slate-200 border-t-4 border-t-indigo-500"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-xl ${
            enabled ? "bg-red-100 text-red-600" : "bg-indigo-50 text-indigo-600"
          }`}
        >
          {enabled ? <DatabaseZap size={22} /> : <ShieldCheck size={22} />}
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-800">
            Database Failure Injection
          </h2>

          <p className="text-sm text-slate-500 mt-1 leading-relaxed max-w-2xl">
            {enabled
              ? "Failure simulation is currently active. The next incoming event will intentionally bypass successful storage and enter the failed queue."
              : "Enable controlled backend failure mode to test how the ingestion pipeline reacts when database persistence is unavailable."}
          </p>

          <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold">
            {enabled ? (
              <span className="px-3 py-1 rounded-full bg-red-100 text-red-700 flex items-center gap-1">
                <AlertTriangle size={14} /> Failure Mode Enabled
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700">
                System Healthy
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleToggle}
        disabled={loading}
        className={`w-16 h-9 rounded-full relative transition-all ${
          enabled ? "bg-red-500" : "bg-indigo-500"
        } ${loading ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span
          className={`absolute top-1.5 w-6 h-6 bg-white rounded-full transition-all ${
            enabled ? "left-9" : "left-1"
          }`}
        ></span>
      </button>
    </div>
  );
};

export default FailureToggle;