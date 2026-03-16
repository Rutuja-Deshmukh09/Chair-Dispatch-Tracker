import { useCreateDemo, getListDemosQueryKey, getGetDemoStatsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Building2, Package, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const schema = z.object({
  clientName: z.string().min(1, "Client Name is required"),
  contactPerson: z.string().min(1, "Contact Person is required"),
  contactPhone: z.string().min(1, "Phone number is required"),
  address: z.string().optional(),
  chairModel: z.string().min(1, "Chair Model is required"),
  chairId: z.string().min(1, "Chair ID/Serial is required"),
  dispatchDate: z.string().min(1, "Dispatch Date is required"),
  expectedReturnDate: z.string().min(1, "Expected Return Date is required"),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewDemo() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      dispatchDate: new Date().toISOString().split('T')[0],
      expectedReturnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }
  });

  const { mutate, isPending } = useCreateDemo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDemosQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetDemoStatsQueryKey() });
        toast({
          title: "Demo Dispatched Successfully",
          description: "The chair tracking record has been created.",
        });
        setLocation("/demos");
      },
      onError: () => {
        toast({
          title: "Error creating record",
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    }
  });

  const onSubmit = (data: FormValues) => {
    mutate({ data });
  };

  const InputField = ({ label, id, type = "text", icon: Icon, error, ...props }: any) => (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />}
        <input
          id={id}
          type={type}
          className={cn(
            "w-full rounded-xl border bg-background px-4 py-3 transition-all outline-none",
            Icon ? "pl-10" : "",
            error ? "border-destructive focus:ring-2 focus:ring-destructive/20" : "border-input focus:border-primary focus:ring-2 focus:ring-primary/20",
            type === 'date' ? "min-h-[48px]" : ""
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-destructive font-medium">{error.message}</p>}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto space-y-6 pb-12"
    >
      <div className="flex items-center gap-4">
        <Link href="/demos" className="p-2 rounded-full hover:bg-secondary transition-colors text-muted-foreground">
          <ArrowLeft className="w-6 h-6" />
        </Link>
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">New Demo Request</h1>
          <p className="text-muted-foreground mt-1">Log a new chair dispatch to start tracking.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Client Details */}
        <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border overflow-hidden">
          <div className="bg-secondary/30 p-4 border-b flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">Client Information</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Client / Company Name" id="clientName" {...register("clientName")} error={errors.clientName} />
              <InputField label="Contact Person" id="contactPerson" {...register("contactPerson")} error={errors.contactPerson} />
              <InputField label="Contact Phone" id="contactPhone" type="tel" {...register("contactPhone")} error={errors.contactPhone} />
            </div>
            <div className="space-y-2">
              <label htmlFor="address" className="text-sm font-semibold text-foreground">Address</label>
              <textarea
                id="address"
                rows={3}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                placeholder="Client site address..."
                {...register("address")}
              />
            </div>
          </div>
        </div>

        {/* Chair Details */}
        <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border overflow-hidden">
          <div className="bg-secondary/30 p-4 border-b flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">Chair Details</h2>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="Chair Model" id="chairModel" {...register("chairModel")} error={errors.chairModel} />
            <InputField label="Chair ID / Serial Number" id="chairId" {...register("chairId")} error={errors.chairId} />
          </div>
        </div>

        {/* Timeline & Notes */}
        <div className="bg-card rounded-2xl shadow-lg shadow-black/5 border overflow-hidden">
          <div className="bg-secondary/30 p-4 border-b flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">Timeline & Notes</h2>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Dispatch Date" id="dispatchDate" type="date" {...register("dispatchDate")} error={errors.dispatchDate} />
              <InputField label="Expected Return Date" id="expectedReturnDate" type="date" {...register("expectedReturnDate")} error={errors.expectedReturnDate} />
            </div>
            <div className="space-y-2">
              <label htmlFor="notes" className="text-sm font-semibold text-foreground">Additional Notes</label>
              <textarea
                id="notes"
                rows={4}
                className="w-full rounded-xl border border-input bg-background px-4 py-3 transition-all outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none"
                placeholder="Any special requirements, delivery instructions, or context..."
                {...register("notes")}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4 pt-4">
          <Link href="/demos" className="px-6 py-3 rounded-xl font-medium text-foreground hover:bg-secondary transition-colors">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center px-8 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
                Processing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Save className="w-5 h-5" />
                Dispatch Chair
              </span>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
