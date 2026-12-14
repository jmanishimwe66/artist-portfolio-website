import { useState } from 'react';
import { useRoute, go } from './router.js';
import * as api from './api/index.js';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Orders from './pages/Orders.jsx';
import Bookings from './pages/Bookings.jsx';
import Users from './pages/Users.jsx';
import Products from './pages/Products.jsx';
import Pictures from './pages/Pictures.jsx';
import Messages from './pages/Messages.jsx';
import Content from './pages/Content.jsx';
import Settings from './pages/Settings.jsx';

const PAGES = {
  '/': Dashboard,
  '/orders': Orders,
  '/bookings': Bookings,
  '/users': Users,
  '/products': Products,
  '/pictures': Pictures,
  '/messages': Messages,
  '/content': Content,
  '/settings': Settings,
};

export default function App() {
  const route = useRoute();
  const [admin, setAdmin] = useState(api.currentAdmin);

  if (!admin) return <Login onLogin={(a) => { setAdmin(a); go('/'); }} />;

  const Page = PAGES[route] || Dashboard;
  return (
    <Layout route={route} admin={admin} onLogout={async () => { await api.logout(); setAdmin(null); go('/'); }}>
      <Page admin={admin} onAdminChange={setAdmin} />
    </Layout>
  );
}
