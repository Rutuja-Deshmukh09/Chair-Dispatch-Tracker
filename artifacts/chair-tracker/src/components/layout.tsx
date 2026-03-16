import { Link, useLocation } from "wouter";
import { LayoutDashboard, List, PlusCircle, Armchair, Menu, X, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useListDemos } from "@workspace/api-client-react";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "All Demos", href: "/demos", icon: List },
  { name: "New Request", href: "/new", icon: PlusCircle },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Poll for overdue items to show notification dot
  const { data: demos } = useListDemos(undefined, {
    query: { refetchInterval: 30000 } 
  });
  const overdueCount = demos?.filter(d => d.isOverdue && d.status !== 'received_back').length || 0;

  const NavigationLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {navItems.map((item) => {
        const active = location === item.href || (item.href !== '/' && location.startsWith(item.href));
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onClick}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium group",
              active
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <item.icon className={cn("w-5 h-5 transition-transform duration-200", active ? "scale-110" : "group-hover:scale-110")} />
            {item.name}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex h-screen bg-background font-sans overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="w-72 border-r bg-card shadow-sm hidden md:flex flex-col relative z-20">
        <div className="p-6 flex items-center gap-3 border-b border-border/50">
          <div className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground p-2 rounded-xl shadow-inner">
            <Armchair className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            DemoTrack<span className="text-primary">.</span>
          </span>
        </div>
        
        <div className="p-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Menu
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <NavigationLinks />
        </nav>

        <div className="p-6 border-t border-border/50 mt-auto bg-secondary/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shadow-sm border border-primary/20">
              JS
            </div>
            <div>
              <p className="text-sm font-semibold">John Smith</p>
              <p className="text-xs text-muted-foreground">Logistics Manager</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-72 bg-card shadow-2xl z-50 transform transition-transform duration-300 ease-in-out md:hidden flex flex-col",
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between border-b">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-xl">
              <Armchair className="w-6 h-6" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">DemoTrack.</span>
          </div>
          <button onClick={() => setMobileMenuOpen(false)} className="p-2 bg-secondary rounded-full text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <NavigationLinks onClick={() => setMobileMenuOpen(false)} />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50/50">
        <header className="h-16 border-b bg-white/70 backdrop-blur-md flex items-center justify-between px-4 md:px-8 shrink-0 z-10 sticky top-0 shadow-sm shadow-black/5">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 text-muted-foreground hover:bg-secondary rounded-lg md:hidden"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="font-display font-bold text-lg hidden sm:block">
              {navItems.find(i => location === i.href || (i.href !== '/' && location.startsWith(i.href)))?.name || "Details"}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative p-2 text-muted-foreground hover:bg-secondary rounded-full cursor-pointer transition-colors">
              <Bell className="w-5 h-5" />
              {overdueCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-destructive rounded-full border-2 border-card animate-pulse" />
              )}
            </div>
          </div>
        </header>
        
        <div className="flex-1 overflow-auto relative">
          <div className="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent pointer-events-none h-32" />
          <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto relative z-10 w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
