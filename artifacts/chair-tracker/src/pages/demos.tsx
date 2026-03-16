import { useState, useMemo } from "react";
import { useListDemos } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Search, Filter, ArrowUpRight, Building2, ChevronDown, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { format, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function Demos() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const { data: demos, isLoading } = useListDemos({
    clientName: search || undefined,
    status: statusFilter as any || undefined,
  });

  const grouped = useMemo(() => {
    if (!demos) return [];
    const map = new Map<string, typeof demos>();
    for (const demo of demos) {
      if (!map.has(demo.clientName)) map.set(demo.clientName, []);
      map.get(demo.clientName)!.push(demo);
    }
    return Array.from(map.entries()).map(([clientName, items]) => ({
      clientName,
      items,
      hasOverdue: items.some((d) => d.isOverdue && d.status !== "received_back"),
      dispatched: items.filter((d) => d.status === "dispatched").length,
      receivedBack: items.filter((d) => d.status === "received_back").length,
    }));
  }, [demos]);

  const toggleCollapse = (clientName: string) => {
    setCollapsed((prev) => ({ ...prev, [clientName]: !prev[clientName] }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">All Demos</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track your complete inventory history.
          </p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-card p-4 rounded-2xl shadow-sm border flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by client name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        <div className="flex gap-4">
          <div className="relative min-w-[200px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none transition-all"
            >
              <option value="">All Statuses</option>
              <option value="dispatched">Dispatched</option>
              <option value="received_back">Received Back</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grouped Table */}
      {isLoading ? (
        <div className="bg-card rounded-2xl border p-12 text-center text-muted-foreground animate-pulse">
          Loading records...
        </div>
      ) : grouped.length === 0 ? (
        <div className="bg-card rounded-2xl border p-12 text-center">
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-foreground">No records found</p>
          <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map(({ clientName, items, hasOverdue, dispatched, receivedBack }) => {
            const isCollapsed = collapsed[clientName] ?? false;
            return (
              <div
                key={clientName}
                className="bg-card rounded-2xl shadow-lg shadow-black/5 border overflow-hidden"
              >
                {/* Client Header */}
                <button
                  onClick={() => toggleCollapse(clientName)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-secondary/40 hover:bg-secondary/70 transition-colors border-b"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${hasOverdue ? "bg-red-100 text-red-600" : "bg-primary/10 text-primary"}`}>
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-foreground text-base leading-tight">
                        {clientName}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {items[0].contactPerson} &bull; {items.length} chair{items.length !== 1 ? "s" : ""}
                      </div>
                    </div>
                    {hasOverdue && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600 border border-red-200">
                        Overdue
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="hidden sm:flex items-center gap-3 text-sm">
                      {dispatched > 0 && (
                        <span className="flex items-center gap-1.5 text-indigo-600">
                          <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                          {dispatched} Dispatched
                        </span>
                      )}
                      {receivedBack > 0 && (
                        <span className="flex items-center gap-1.5 text-emerald-600">
                          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          {receivedBack} Received
                        </span>
                      )}
                    </div>
                    {isCollapsed ? (
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {/* Chair Rows */}
                <AnimatePresence initial={false}>
                  {!isCollapsed && (
                    <motion.div
                      key="content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ overflow: "hidden" }}
                    >
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="text-muted-foreground text-xs uppercase tracking-wider bg-secondary/20">
                            <th className="font-semibold px-5 py-2.5 border-b">Chair Model</th>
                            <th className="font-semibold px-5 py-2.5 border-b">Chair ID</th>
                            <th className="font-semibold px-5 py-2.5 border-b">Dispatched</th>
                            <th className="font-semibold px-5 py-2.5 border-b">Expected Return</th>
                            <th className="font-semibold px-5 py-2.5 border-b text-center">Status</th>
                            <th className="font-semibold px-5 py-2.5 border-b text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50 text-sm">
                          {items.map((demo) => (
                            <tr
                              key={demo.id}
                              onClick={() => setLocation(`/demos/${demo.id}`)}
                              className={`hover:bg-primary/5 transition-colors cursor-pointer group ${
                                demo.isOverdue && demo.status !== "received_back"
                                  ? "bg-red-50/50"
                                  : ""
                              }`}
                            >
                              <td className="px-5 py-3.5">
                                <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                                  {demo.chairModel}
                                </div>
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="text-xs font-mono px-2 py-1 bg-secondary rounded border text-muted-foreground">
                                  {demo.chairId}
                                </span>
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2 text-foreground">
                                  <span className="w-2 h-2 rounded-full bg-blue-400 flex-shrink-0"></span>
                                  {format(parseISO(demo.dispatchDate), "MMM d, yyyy")}
                                </div>
                              </td>
                              <td className="px-5 py-3.5">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <span
                                    className={`w-2 h-2 rounded-full flex-shrink-0 ${
                                      demo.isOverdue && demo.status !== "received_back"
                                        ? "bg-destructive animate-pulse"
                                        : "bg-orange-400"
                                    }`}
                                  ></span>
                                  {format(parseISO(demo.expectedReturnDate), "MMM d, yyyy")}
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                <StatusBadge status={demo.status} isOverdue={demo.isOverdue} />
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <button className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                                  <ArrowUpRight className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
