import { useRouter } from './router.jsx';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Shop from './pages/Shop.jsx';
import Wellness from './pages/Wellness.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

const ROUTES = {
  '/': Home,
  '/about': About,
  '/shop': Shop,
  '/wellness': Wellness,
  '/contact': Contact,
  '/login': Login,
  '/register': Register,
};

export default function App() {
  const { path } = useRouter();
  const Page = ROUTES[path] || NotFound;
  return (
    <Layout>
      <Page />
    </Layout>
  );
}
