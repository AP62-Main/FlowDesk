import { Toaster } from 'react-hot-toast';
import AppRouter from './router';

export default function App() {
  return (
    <>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#1C1C28',
            color: '#F8FAFC',
            border: '1px solid rgba(255,255,255,0.1)',
          },
        }}
      />
    </>
  );
}
