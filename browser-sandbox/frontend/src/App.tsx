import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import IDEWorkspace from './components/IDEWorkspace';
import './App.css';

function MainApp() {
  const { currentView } = useWorkspace();

  switch (currentView) {
    case 'landing':
      return <LandingPage />;
    case 'dashboard':
      return <Dashboard />;
    case 'workspace':
      return <IDEWorkspace />;
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <WorkspaceProvider>
      <MainApp />
    </WorkspaceProvider>
  );
}
