import { useGetDemoStats, useListDemos } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Package, Truck, UserCheck, RefreshCcw, CheckCircle2, AlertTriangle, ArrowRight, PlusCircle, Armchair } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { format, parseISO } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDemoStats();
  
  // Get recent demos for the quick list
  const { data: demos, isLoading: demosLoading } = useListDemos();

  const overdueDemos = demos?.filter(d => d.isOverdue && d.status !== 'received_back') || [];
  const recentDemos = demos?.slice(0, 5) || [];

  const statCards = [
    { label: "Total Tracked", value: stats?.total || 0, icon: Package, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Dispatched", value: stats?.dispatched || 0, icon: Truck, color: "text-indigo-600", bg: "bg-indigo-100" },
    { label: "With Client", value: stats?.withClient || 0, icon: UserCheck, color: "text-amber-600", bg: "bg-amber-100" },
    { label: "Return Initiated", value: stats?.returnInitiated || 0, icon: RefreshCcw, color: "text-orange-600", bg: "bg-orange-100" },
    { label: "Received Back", value: stats?.receivedBack || 0, icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-100" },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Welcome back, John</h1>
          <p className="text-muted-foreground mt-1">Here is the current status of your demo fleet.</p>
        </div>
        <Link 
          href="/new" 
          className="inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <PlusCircle className="w-5 h-5 mr-2" />
          Dispatch Chair
        </Link>
      </div>

      {/* Stats Grid */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
      >
        {statCards.map((card, i) => (
          <motion.div key={i} variants={item} className="bg-card rounded-2xl p-5 shadow-lg shadow-black/5 border border-border/50 hover:shadow-xl hover:border-primary/20 transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2.5 rounded-xl ${card.bg} ${card.color} group-hover:scale-110 transition-transform duration-300`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              {statsLoading ? (
                <div className="h-8 w-16 bg-secondary animate-pulse rounded mt-1" />
              ) : (
                <p className="text-3xl font-bold font-display text-foreground mt-1">{card.value}</p>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content - Recent Demos */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display">Recent Activity</h2>
            <Link href="/demos" className="text-sm font-medium text-primary hover:text-primary/80 flex items-center">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border border-border/50 overflow-hidden">
            {demosLoading ? (
              <div className="p-8 text-center text-muted-foreground animate-pulse">Loading recent activity...</div>
            ) : recentDemos.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-bold">No demos yet</h3>
                <p className="text-muted-foreground mt-1">Dispatch your first demo chair to see it here.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {recentDemos.map((demo) => (
                  <Link 
                    key={demo.id} 
                    href={`/demos/${demo.id}`}
                    className="block hover:bg-secondary/30 transition-colors p-5 group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center shrink-0">
                          <Armchair className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <div>
                          <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">
                            {demo.clientName}
                          </h4>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {demo.chairModel} • ID: {demo.chairId}
                          </p>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                        <StatusBadge status={demo.status} isOverdue={demo.isOverdue} />
                        <span className="text-xs text-muted-foreground font-medium bg-secondary px-2 py-1 rounded-md">
                          Dispatched: {format(parseISO(demo.dispatchDate), 'MMM d')}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column - Action Needed */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display flex items-center">
              Action Needed
              {overdueDemos.length > 0 && (
                <span className="ml-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                  {overdueDemos.length}
                </span>
              )}
            </h2>
          </div>

          <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border border-destructive/20 overflow-hidden">
            <div className="bg-destructive/5 p-4 border-b border-destructive/10 flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <h3 className="font-bold text-destructive">Overdue Returns</h3>
            </div>
            
            {demosLoading ? (
              <div className="p-6 text-center text-muted-foreground">Checking records...</div>
            ) : overdueDemos.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-3 opacity-50" />
                <p>All chairs are on schedule.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {overdueDemos.map((demo) => (
                  <Link 
                    key={demo.id} 
                    href={`/demos/${demo.id}`}
                    className="block p-4 hover:bg-destructive/5 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-foreground">{demo.clientName}</h4>
                      <StatusBadge status={demo.status} />
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="bg-secondary text-muted-foreground px-2 py-1 rounded-md border border-border/50">
                        {demo.chairModel}
                      </span>
                      <span className="bg-destructive/10 text-destructive font-medium px-2 py-1 rounded-md border border-destructive/20">
                        Due: {format(parseISO(demo.expectedReturnDate), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
