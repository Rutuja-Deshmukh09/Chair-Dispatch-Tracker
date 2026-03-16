import { useGetDemo, useUpdateDemo, useDeleteDemo, getListDemosQueryKey, getGetDemoStatsQueryKey, getGetDemoQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, Link, useParams } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, Package, Calendar, Clock, Edit3, Trash2, Check } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { cn } from "@/lib/utils";

const ALL_STATUSES = [
  { id: 'dispatched', label: 'Dispatched', color: 'bg-blue-500' },
  { id: 'with_client', label: 'With Client', color: 'bg-amber-500' },
  { id: 'return_initiated', label: 'Return Initiated', color: 'bg-orange-500' },
  { id: 'received_back', label: 'Received Back', color: 'bg-emerald-500' },
];

export default function DemoDetail() {
  const params = useParams();
  const id = Number(params.id);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: demo, isLoading } = useGetDemo(id);
  
  const [statusInput, setStatusInput] = useState<any>("");
  const [actualReturnInput, setActualReturnInput] = useState(new Date().toISOString().split('T')[0]);
  const [notesInput, setNotesInput] = useState("");
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Initialize state once data loads
  if (demo && !statusInput && statusInput !== demo.status) {
    setStatusInput(demo.status);
    setNotesInput(demo.notes || "");
    if (demo.actualReturnDate) {
      setActualReturnInput(demo.actualReturnDate);
    }
  }

  const { mutate: update, isPending: isUpdating } = useUpdateDemo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDemoQueryKey(id) });
        queryClient.invalidateQueries({ queryKey: getListDemosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDemoStatsQueryKey() });
        toast({ title: "Updated successfully" });
        setIsEditingNotes(false);
      }
    }
  });

  const { mutate: deleteDemo, isPending: isDeleting } = useDeleteDemo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDemosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDemoStatsQueryKey() });
        toast({ title: "Record deleted" });
        setLocation("/demos");
      }
    }
  });

  if (isLoading) {
    return <div className="p-12 text-center text-muted-foreground animate-pulse">Loading record details...</div>;
  }

  if (!demo) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-2xl font-bold">Record not found</h2>
        <Link href="/demos" className="text-primary mt-4 inline-block hover:underline">Return to list</Link>
      </div>
    );
  }

  const handleUpdateStatus = () => {
    update({
      id,
      data: {
        status: statusInput,
        actualReturnDate: statusInput === 'received_back' ? actualReturnInput : demo.actualReturnDate,
      }
    });
  };

  const handleUpdateNotes = () => {
    update({
      id,
      data: { notes: notesInput }
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this record? This action cannot be undone.")) {
      deleteDemo({ id });
    }
  };

  // Calculate progress index for the visual bar
  const currentIndex = ALL_STATUSES.findIndex(s => s.id === demo.status);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto space-y-8 pb-12"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-card p-6 md:p-8 rounded-3xl shadow-lg shadow-black/5 border border-border/50">
        <div className="flex items-start gap-4">
          <Link href="/demos" className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground shrink-0 mt-1">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-display font-bold text-foreground">{demo.clientName}</h1>
              <StatusBadge status={demo.status} isOverdue={demo.isOverdue} className="text-sm px-3 py-1" />
            </div>
            <p className="text-muted-foreground font-medium flex items-center gap-2">
              <Package className="w-4 h-4" /> {demo.chairModel} <span className="opacity-50">•</span> ID: {demo.chairId}
            </p>
          </div>
        </div>
        
        <button 
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex items-center gap-2 text-destructive hover:bg-destructive/10 px-4 py-2 rounded-xl transition-colors self-start md:self-auto font-medium"
        >
          <Trash2 className="w-4 h-4" />
          Delete
        </button>
      </div>

      {/* Visual Status Timeline */}
      <div className="bg-card p-8 rounded-3xl shadow-sm border">
        <h3 className="font-bold text-lg mb-8">Tracking Progress</h3>
        <div className="relative">
          {/* Background Track */}
          <div className="absolute top-5 left-0 w-full h-1 bg-secondary rounded-full -z-10" />
          {/* Active Track */}
          <div 
            className="absolute top-5 left-0 h-1 bg-primary rounded-full -z-10 transition-all duration-500 ease-in-out"
            style={{ width: `${(currentIndex / (ALL_STATUSES.length - 1)) * 100}%` }}
          />
          
          <div className="flex justify-between relative">
            {ALL_STATUSES.map((status, index) => {
              const isCompleted = index <= currentIndex;
              const isCurrent = index === currentIndex;
              
              return (
                <div key={status.id} className="flex flex-col items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-300",
                    isCompleted ? `${status.color} border-card text-white shadow-md shadow-${status.color}/30` : "bg-card border-secondary text-muted-foreground",
                    isCurrent && "ring-4 ring-primary/20 scale-110"
                  )}>
                    {isCompleted ? <Check className="w-5 h-5" /> : <div className="w-3 h-3 rounded-full bg-secondary" />}
                  </div>
                  <span className={cn(
                    "text-sm font-bold text-center w-24",
                    isCurrent ? "text-foreground" : isCompleted ? "text-foreground/80" : "text-muted-foreground"
                  )}>
                    {status.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Info Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Client Details Grid */}
          <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
            <div className="bg-secondary/30 p-5 border-b flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Contact Information</h2>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-12">
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-1">Contact Person</p>
                <p className="font-medium text-foreground text-lg">{demo.contactPerson}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-1">Email Address</p>
                <a href={`mailto:${demo.contactEmail}`} className="font-medium text-primary hover:underline text-lg">{demo.contactEmail}</a>
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground mb-1">Phone Number</p>
                <a href={`tel:${demo.contactPhone}`} className="font-medium text-primary hover:underline text-lg">{demo.contactPhone}</a>
              </div>
            </div>
          </div>

          {/* Dates & Notes */}
          <div className="bg-card rounded-2xl shadow-sm border overflow-hidden">
             <div className="bg-secondary/30 p-5 border-b flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="font-bold text-lg">Timeline & Notes</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Dispatched On</p>
                  <p className="font-medium text-foreground">{format(parseISO(demo.dispatchDate), 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1 flex items-center gap-1">
                    Expected Return
                    {demo.isOverdue && demo.status !== 'received_back' && <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />}
                  </p>
                  <p className={cn("font-medium", demo.isOverdue && demo.status !== 'received_back' ? "text-destructive" : "text-foreground")}>
                    {format(parseISO(demo.expectedReturnDate), 'MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Actual Return</p>
                  <p className="font-medium text-foreground">
                    {demo.actualReturnDate ? format(parseISO(demo.actualReturnDate), 'MMMM d, yyyy') : '—'}
                  </p>
                </div>
              </div>

              <div className="pt-6 border-t">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm font-semibold text-foreground">Additional Notes</p>
                  {!isEditingNotes && (
                    <button onClick={() => setIsEditingNotes(true)} className="text-primary hover:bg-primary/10 p-2 rounded-lg text-sm font-medium flex items-center gap-1 transition-colors">
                      <Edit3 className="w-4 h-4" /> Edit
                    </button>
                  )}
                </div>
                
                {isEditingNotes ? (
                  <div className="space-y-3 animate-in fade-in zoom-in-95 duration-200">
                    <textarea 
                      className="w-full min-h-[100px] p-4 rounded-xl border border-input focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-y bg-background"
                      value={notesInput}
                      onChange={e => setNotesInput(e.target.value)}
                      placeholder="Add notes here..."
                    />
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => { setIsEditingNotes(false); setNotesInput(demo.notes || ""); }} className="px-4 py-2 rounded-lg hover:bg-secondary font-medium transition-colors">Cancel</button>
                      <button onClick={handleUpdateNotes} disabled={isUpdating} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium shadow-md hover:shadow-lg transition-all disabled:opacity-50">
                        {isUpdating ? "Saving..." : "Save Notes"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-secondary/30 rounded-xl p-4 min-h-[100px] text-foreground/80 whitespace-pre-wrap border border-border/50">
                    {demo.notes || <span className="text-muted-foreground italic">No notes provided.</span>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Column */}
        <div className="space-y-6">
          <div className="bg-gradient-to-b from-card to-card border rounded-2xl shadow-xl shadow-black/5 overflow-hidden sticky top-24">
            <div className="p-1 h-1 bg-gradient-to-r from-primary to-accent" />
            <div className="p-6">
              <h3 className="font-bold text-xl mb-1 flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" /> Manage Status
              </h3>
              <p className="text-sm text-muted-foreground mb-6">Update the current location of this chair.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold block mb-2 text-foreground">Current Status</label>
                  <select 
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none font-medium shadow-sm transition-all"
                  >
                    {ALL_STATUSES.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                {statusInput === 'received_back' && (
                  <div className="animate-in slide-in-from-top-2 fade-in duration-300">
                    <label className="text-sm font-semibold block mb-2 text-foreground">Actual Return Date</label>
                    <input 
                      type="date"
                      value={actualReturnInput}
                      onChange={e => setActualReturnInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none font-medium shadow-sm"
                    />
                  </div>
                )}

                <button 
                  onClick={handleUpdateStatus}
                  disabled={isUpdating || (statusInput === demo.status && (statusInput !== 'received_back' || actualReturnInput === demo.actualReturnDate))}
                  className="w-full py-3.5 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200 mt-2"
                >
                  {isUpdating ? "Updating..." : "Update Record"}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
