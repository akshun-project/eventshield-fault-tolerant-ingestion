 import {
  UploadCloud,
  ScanSearch,
  Fingerprint,
  ShieldAlert,
  Database,
  ArrowRight,
} from "lucide-react";

const PipelineInfo = () => {
  const steps = [
    {
      title: "Raw Event Capture",
      desc: "Incoming unreliable client payload is accepted.",
      icon: <UploadCloud size={18} />,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      title: "Schema Normalization",
      desc: "Payload fields are transformed into a unified structure.",
      icon: <ScanSearch size={18} />,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Fingerprint Deduplication",
      desc: "Duplicate events are detected using content signatures.",
      icon: <Fingerprint size={18} />,
      color: "bg-amber-50 text-amber-700",
    },
    {
      title: "Failure Safe Validation",
      desc: "Malformed payloads or DB failures are safely routed.",
      icon: <ShieldAlert size={18} />,
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Aggregated Output",
      desc: "Clean processed records are stored and visualized.",
      icon: <Database size={18} />,
      color: "bg-emerald-50 text-emerald-700",
    },
  ];

  return (
    <div className="bg-white rounded-3xl shadow-md p-6 border border-slate-200 border-t-4 border-t-indigo-500">
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Event Processing Pipeline</h2>
      <p className="text-sm text-slate-500 mb-6">
        High level overview of how each incoming event moves through normalization,
        validation, deduplication and safe persistence stages.
      </p>

      <div className="flex flex-col xl:flex-row xl:items-stretch gap-3">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center gap-3 flex-1">
            <div className={`rounded-2xl p-4 flex-1 ${step.color} min-h-[120px]`}>
              <div className="mb-3">{step.icon}</div>
              <h3 className="font-semibold text-sm mb-2">{step.title}</h3>
              <p className="text-xs leading-relaxed opacity-80">{step.desc}</p>
            </div>

            {index !== steps.length - 1 && (
              <ArrowRight className="hidden xl:block text-slate-400" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default PipelineInfo;