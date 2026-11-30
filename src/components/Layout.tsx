import { Link, useLocation } from 'wouter';
import { Calculator, Landmark, List, GitCompare, LayoutDashboard } from 'lucide-react';
import { UpdateBanner } from '@/components/UpdateBanner';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: '/uebersicht', icon: LayoutDashboard, label: 'Übersicht' },
    { href: '/', icon: Calculator, label: 'Analyse' },
    { href: '/steuer', icon: Landmark, label: 'Steuer' },
    { href: '/szenarien', icon: GitCompare, label: 'Szenarien' },
    { href: '/objekte', icon: List, label: 'Objekte' },
  ];

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card shadow-sm">
        <div className="container mx-auto max-w-5xl flex h-14 md:h-16 items-center px-4">
          <div className="font-bold text-xl text-primary flex-1 tracking-tight">Invest</div>
          <nav className="hidden sm:flex gap-1 md:gap-2">
            {navItems.map(item => {
              const active = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href} 
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`} 
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <UpdateBanner />
      <main className="flex-1 container mx-auto max-w-5xl p-4 md:py-8 pb-24 sm:pb-8">
        {children}
      </main>
      
      {/* Mobile Bottom Navigation */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-card flex justify-around p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-4px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_10px_rgba(0,0,0,0.2)]">
        {navItems.map(item => {
          const active = location === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href} 
              className={`flex flex-col items-center justify-center gap-1 p-2 w-16 h-14 rounded-lg transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:bg-muted'}`} 
              data-testid={`nav-bottom-${item.label.toLowerCase()}`}
            >
              <item.icon className={`h-5 w-5 ${active ? 'text-primary' : 'text-muted-foreground'}`} />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
