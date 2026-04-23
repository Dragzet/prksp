import { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RequestsList from './pages/RequestsList';
import type { Page } from './types';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');

  return (
    <Layout currentPage={page} onNavigate={setPage}>
      {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
      {page === 'requests' && <RequestsList />}
    </Layout>
  );
}
