import { useState } from "react";
import { useListDemos } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Search, Filter, CalendarDays, MoreHorizontal, ArrowUpRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";

export default function Demos() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const { data: demos, isLoading } = useListDemos({
    clientName: search || undefined,
    status: statusFilter as any || undefined
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-12"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">All Demos</h1>
          <p className="text-muted-foreground mt-1">Manage and track your complete inventory history.</p>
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
              <option value="with_client">With Client</option>
              <option value="return_initiated">Return Initiated</option>
              <option value="received_back">Received Back</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary/50 text-muted-foreground text-sm uppercase tracking-wider">
                <th className="font-semibold p-4 border-b">Client & Contact</th>
                <th className="font-semibold p-4 border-b">Chair Details</th>
                <th className="font-semibold p-4 border-b">Timeline</th>
                <th className="font-semibold p-4 border-b text-center">Status</th>
                <th className="font-semibold p-4 border-b text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-sm">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-muted-foreground animate-pulse">
                    Loading records...
                  </td>
                </tr>
              ) : demos?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center">
                    <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-lg font-semibold text-foreground">No records found</p>
                    <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
                  </td>
                </tr>
              ) : (
                demos?.map((demo) => (
                  <tr 
                    key={demo.id} 
                    onClick={() => setLocation(`/demos/${demo.id}`)}
                    className="hover:bg-primary/5 transition-colors cursor-pointer group"
                  >
                    <td className="p-4">
                      <div className="font-bold text-foreground group-hover:text-primary transition-colors">{demo.clientName}</div>
                      <div className="text-muted-foreground mt-0.5">{demo.contactPerson}</div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-foreground">{demo.chairModel}</div>
                      <div className="text-muted-foreground text-xs mt-0.5 px-2 py-0.5 bg-secondary rounded inline-block border">
                        ID: {demo.chairId}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-foreground">
                        <span className="w-2 h-2 rounded-full bg-blue-400" title="Dispatched"></span>
                        {format(parseISO(demo.dispatchDate), 'MMM d, yyyy')}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                        <span className={`w-2 h-2 rounded-full ${demo.isOverdue && demo.status !== 'received_back' ? 'bg-destructive animate-pulse' : 'bg-orange-400'}`} title="Expected Return"></span>
                        {format(parseISO(demo.expectedReturnDate), 'MMM d, yyyy')}
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <StatusBadge status={demo.status} isOverdue={demo.isOverdue} />
                    </td>
                    <td className="p-4 text-right">
                      <button className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                        <ArrowUpRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
