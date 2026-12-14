import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';

// Moldura compartilhada por todas as telas (menu + conteúdo + rodapé)
export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-8 flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
