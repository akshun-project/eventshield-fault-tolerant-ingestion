 
import { useEffect, useState } from "react";
import API from "./services/api";
import EventForm from "./components/EventForm";
import FailureToggle from "./components/FailureToggle";
import StatsCards from "./components/StatsCards";
import EventTable from "./components/EventTable";
import AggregationFilter from "./components/AggregationFilter";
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

  const [filters, setFilters] = useState({
    client: "",
    fromDate: "",
    toDate: "",
  });

  const [isFiltered, setIsFiltered] = useState(false);

  const fetchData = async () => {
    try {
      const eventRes = await API.get("/all");
      const statsRes = await API.get("/aggregate");

      setRawEvents(eventRes.data.rawEvents);
      setProcessedEvents(eventRes.data.processedEvents);
      setStats(statsRes.data);

      setFilters({
        client: "",
        fromDate: "",
        toDate: "",
      });

      setIsFiltered(false);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch dashboard data");
    }
  };

  const fetchFilteredStats = async (filterParams) => {
    try {
      const params = new URLSearchParams();

      if (filterParams.client) {
        params.append("client", filterParams.client);
      }

      if (filterParams.fromDate) {
        params.append("from", filterParams.fromDate);
      }

      if (filterParams.toDate) {
        params.append("to", filterParams.toDate);
      }

      const query = params.toString();
      const statsRes = await API.get(
        query ? `/aggregate?${query}` : "/aggregate"
      );

      setStats(statsRes.data);
      setFilters(filterParams);

      const hasActiveFilters =
        Boolean(filterParams.client) ||
        Boolean(filterParams.fromDate) ||
        Boolean(filterParams.toDate);

      setIsFiltered(hasActiveFilters);
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch filtered statistics");
    }
  };

  const clearDemoData = async () => {
    try {
      setResetting(true);

      toast.loading("Clearing demo data...", {
        id: "reset",
      });

      await API.delete("/clear");
      await fetchData();

      setFailureEnabled(false);

      toast.success("Demo data cleared successfully", {
        id: "reset",
      });
    } catch (error) {
      console.log(error);

      toast.error("Unable to clear demo data", {
        id: "reset",
      });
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

        {/* Header */}
        <div className="bg-white rounded-3xl shadow-md px-7 py-6 border border-slate-200 border-t-4 border-t-indigo-500">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
                <Activity size={34} />
              </div>

              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate-800">
                  EventShield Monitoring Dashboard
                </h1>

                <p className="text-slate-500 text-sm md:text-base mt-2 leading-relaxed max-w-2xl">
                  Monitor event ingestion, validation, duplicate detection,
                  failure handling, and aggregated results.
                </p>
              </div>
            </div>

            <button
              onClick={clearDemoData}
              disabled={resetting}
              className="self-start xl:self-center px-5 py-2 cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-sm transition disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {resetting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Clearing...
                </>
              ) : (
                "Clear Demo Data"
              )}
            </button>
          </div>
        </div>

        {/* Aggregated Statistics */}
        <StatsCards
          stats={stats}
          failedEvents={rawEvents}
        />

        {/* Aggregation Filters */}
        <AggregationFilter
          onApplyFilters={fetchFilteredStats}
          isFiltered={isFiltered}
        />

        {/* Processing Pipeline */}
        <PipelineInfo />

        {/* Failure Simulation */}
        <FailureToggle
          failureEnabled={failureEnabled}
          setFailureEnabled={setFailureEnabled}
        />

        {/* Event Ingestion */}
        <EventForm
          refreshData={fetchData}
          failureEnabled={failureEnabled}
          setFailureEnabled={setFailureEnabled}
        />

        {/* Failed / Rejected / Duplicate Events */}
        <EventTable
          title="Failed / Rejected / Duplicate Event Logs"
          events={rawEvents}
        />

        {/* Successfully Processed Events */}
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
