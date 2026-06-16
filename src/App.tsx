import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginForm } from './components/Auth/LoginForm';
import { SignUpForm } from './components/Auth/SignUpForm';
import { DashboardLayout } from './components/Dashboard/DashboardLayout';
import { OverviewView } from './components/Dashboard/OverviewView';
import { ProductsView } from './components/Dashboard/ProductsView';
import { JourneyView } from './components/Dashboard/JourneyView';
import { BlockchainView } from './components/Dashboard/BlockchainView';
import { OrganizationsView } from './components/Dashboard/OrganizationsView';
import { Leaf } from 'lucide-react';

function AuthenticatedApp() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState('overview');

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-4 animate-pulse">
            <Leaf className="w-10 h-10 text-white" />
          </div>
          <p className="text-gray-700 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <DashboardLayout currentView={currentView} onViewChange={setCurrentView}>
      {currentView === 'overview' && <OverviewView />}
      {currentView === 'products' && <ProductsView />}
      {currentView === 'journey' && <JourneyView />}
      {currentView === 'blockchain' && <BlockchainView />}
      {currentView === 'organizations' && <OrganizationsView />}
    </DashboardLayout>
  );
}

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl flex items-center justify-center gap-12">
        <div className="hidden lg:block flex-1">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mb-6 shadow-2xl">
              <Leaf className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">CarbonChain</h1>
            <p className="text-xl text-gray-700 mb-6">
              Blockchain-Based Carbon Footprint Tracking
            </p>
            <div className="space-y-3 text-left max-w-md mx-auto">
              <div className="flex items-start space-x-3 bg-white bg-opacity-60 backdrop-blur-sm p-4 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Track Every Stage</h3>
                  <p className="text-sm text-gray-700">Monitor carbon emissions throughout your supply chain</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 bg-white bg-opacity-60 backdrop-blur-sm p-4 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Blockchain Verified</h3>
                  <p className="text-sm text-gray-700">Immutable records ensure data transparency and trust</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 bg-white bg-opacity-60 backdrop-blur-sm p-4 rounded-lg">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Real-Time Analytics</h3>
                  <p className="text-sm text-gray-700">Make informed decisions with comprehensive insights</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 max-w-md">
          {isLogin ? (
            <LoginForm onToggle={() => setIsLogin(false)} />
          ) : (
            <SignUpForm onToggle={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AuthenticatedApp />
    </AuthProvider>
  );
}

export default App;
