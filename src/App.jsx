import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Explorar from './pages/Explorar.jsx';
import Cadastro from './pages/Cadastro.jsx';
import Detalhes from './pages/Detalhes.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Explorar />} />
        <Route path="cadastro" element={<Cadastro />} />
        <Route path="editar/:id" element={<Cadastro />} />
        <Route path="detalhes" element={<Detalhes />} />
        <Route path="detalhes/:id" element={<Detalhes />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
