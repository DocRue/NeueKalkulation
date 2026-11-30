import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { Layout } from '@/components/Layout';
import { InvestProvider } from '@/context/InvestContext';

// Pages
import Analyse from '@/pages/Analyse';
import Steuer from '@/pages/Steuer';
import Szenarien from '@/pages/Szenarien';
import Objekte from '@/pages/Objekte';
import Uebersicht from '@/pages/Uebersicht';

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/uebersicht" component={Uebersicht} />
        <Route path="/" component={Analyse} />
        <Route path="/steuer" component={Steuer} />
        <Route path="/szenarien" component={Szenarien} />
        <Route path="/objekte" component={Objekte} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <InvestProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
        </InvestProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
