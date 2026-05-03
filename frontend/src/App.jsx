 import { useEffect, useState } from "react";
import API from "./services/api";
import EventForm from "./components/EventForm";
import FailureToggle from "./components/FailureToggle";
import StatsCards from "./components/StatsCards";
import EventTable from "./components/EventTable";
import { Activity } from "lucide-react";
import PipelineInfo from "./components/PipelineInfo";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";

function App() {
  const [rawEvents, setRawEvents] = useState([]);
  const [processedEvents, setProcessedEvents] = useState([]);
  const [resetting, setResetting] = useState(false);
  const [failureEnabled, setFailureEnabled] = useState(false);

  const [stats, setStats] = useState({
    totalProcessed: 0,
    totalAmount: 0,
  });

  const fetchData = async () => {
    try {
      const eventRes = await API.get("/all");
      const statsRes = await API.get("/aggregate");

      setRawEvents(eventRes.data.rawEvents);
      setProcessedEvents(eventRes.data.processedEvents);
      setStats(statsRes.data);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch dashboard data");
    }
  };

  const clearDemoData = async () => {
    try {
      setResetting(true);
      toast.loading("Clearing all demo records...", { id: "reset" });

      await API.delete("/clear");
      await fetchData();
      setFailureEnabled(false);

      toast.success("Demo data cleared successfully", { id: "reset" });
    } catch (error) {
      toast.error("Unable to clear demo data", { id: "reset" });
    } finally {
      setResetting(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-10">
      <Toaster position="top-right" />

      <div className="max-w-7xl mx-auto space-y-8">

        <div className="bg-white rounded-3xl shadow-md px-7 py-6 border border-slate-200 border-t-4 border-t-indigo-500 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
              <Activity size={34} />
            </div>

            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                EventShield Monitoring Dashboard
              </h1>
              <p className="text-slate-500 text-sm md:text-base mt-2 leading-relaxed max-w-2xl">
                Fault-tolerant event ingestion simulator built to demonstrate schema normalization,
                duplicate detection, controlled backend failure handling and real-time metric aggregation.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
              System Monitoring Active
            </div>

            <button
              onClick={clearDemoData}
              disabled={resetting}
              className="px-5 py-2 cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-sm transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {resetting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Resetting...
                </>
              ) : (
                "Reset Demo Data"
              )}
            </button>
          </div>
        </div>

        <StatsCards stats={stats} failedEvents={rawEvents} />

        <PipelineInfo />

        <FailureToggle
          failureEnabled={failureEnabled}
          setFailureEnabled={setFailureEnabled}
        />

        <EventForm
          refreshData={fetchData}
          failureEnabled={failureEnabled}
          setFailureEnabled={setFailureEnabled}
        />

        <EventTable title="Rejected / Duplicate Event Logs" events={rawEvents} />

        <EventTable
          title="Successfully Normalized Events"
          events={processedEvents}
          processed={true}
        />
      </div>
    </div>
  );
}

export default App;