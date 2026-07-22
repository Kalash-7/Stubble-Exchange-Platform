import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';

import ScrollToTop from './components/ScrollToTop';
import PublicLayout from '@/components/layout/PublicLayout';
import Landing from '@/pages/Landing';
import Marketplace from '@/pages/Marketplace';
import ListingDetail from '@/pages/ListingDetail';
import FarmerDashboard from '@/pages/FarmerDashboard';
import BuyerDashboard from '@/pages/BuyerDashboard';
import AdminPanel from '@/pages/AdminPanel';
import Checkout from '@/pages/Checkout';
import Orders from '@/pages/Orders';
import About from '@/pages/About';
import TransporterDashboard from '@/pages/TransporterDashboard';

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();

  // Show loading spinner while checking auth
  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Render the main app
  return (
    <Routes>
      {/* Add your page Route elements here */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/marketplace" element={<Marketplace />} />
        <Route path="/listings/:id" element={<ListingDetail />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<Orders />} />

      </Route>
      <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
      <Route path="/farmer-dashboard/:tab" element={<FarmerDashboard />} />
      <Route path="/buyer-dashboard" element={<BuyerDashboard />} />
      <Route path="/buyer-dashboard/:tab" element={<BuyerDashboard />} />
      <Route path="/transporter-dashboard" element={<TransporterDashboard />} />
      <Route path="/transporter-dashboard/:tab" element={<TransporterDashboard />} />
      <Route path="/about" element={<About />} />
      <Route path="/admin" element={<AdminPanel />} />
      <Route path="/admin/:tab" element={<AdminPanel />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App