import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Navbar } from './components/Navbar';
import { Dashboard } from './pages/Dashboard';
import { Hotspots } from './pages/Hotspots';
import { Devices } from './pages/Devices';
import { Rewards } from './pages/Rewards';
import { NetworkMap } from './pages/NetworkMap';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="container mx-auto px-4 py-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/hotspots" element={<Hotspots />} />
              <Route path="/devices" element={<Devices />} />
              <Route path="/rewards" element={<Rewards />} />
              <Route path="/network" element={<NetworkMap />} />
            </Routes>
          </main>
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
