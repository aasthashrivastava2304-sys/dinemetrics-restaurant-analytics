import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { DatasetProvider } from './context/DatasetContext';
import { AboutProject } from './pages/AboutProject';
import { CustomerReviewAnalysis } from './pages/CustomerReviewAnalysis';
import { DataManagement } from './pages/DataManagement';
import { HomeDashboard } from './pages/HomeDashboard';
import { LocationAnalysis } from './pages/LocationAnalysis';
import { PerformanceAnalytics } from './pages/PerformanceAnalytics';
import { RestaurantExplorer } from './pages/RestaurantExplorer';
import type { PageId } from './types/restaurant';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <HomeDashboard onNavigate={setActivePage} />;
      case 'explorer':
        return <RestaurantExplorer />;
      case 'analytics':
        return <PerformanceAnalytics />;
      case 'reviews':
        return <CustomerReviewAnalysis />;
      case 'locations':
        return <LocationAnalysis />;
      case 'data':
        return <DataManagement />;
      case 'about':
        return <AboutProject />;
      default:
        return <HomeDashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <DatasetProvider>
      <Layout activePage={activePage} onNavigate={setActivePage}>
        {renderPage()}
      </Layout>
    </DatasetProvider>
  );
}
