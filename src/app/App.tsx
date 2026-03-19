import { RouterProvider } from 'react-router';
import { router } from './routes';
import { initMockData } from './store';

// Initialize demo data on first load
initMockData();

export default function App() {
  return <RouterProvider router={router} />;
}
