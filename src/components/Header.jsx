import { Link, NavLink } from 'react-router-dom';
import Icone from './Icone.jsx';
import logo from '../assets/logo-icone.png';

const LINKS = [
  { para: '/', rotulo: 'Explorar', icone: 'busca', exato: true },
  { para: '/cadastro', rotulo: 'Novo registro', icone: 'mais' },
  { para: '/detalhes', rotulo: 'Detalhes', icone: 'info' }
];

// Item ativo = pílula verde (como a navegação da guia de estilo)
const classeLink = ({ isActive }) =>
  `flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 ${
    isActive ? 'bg-primary-800 text-white' : 'text-neutral-700 hover:bg-neutral-200'
  }`;

export default function Header() {
  return (
    <header className="bg-neutral-50 border-b border-neutral-200">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-4" aria-label="Navegação principal">
        <Link to="/" className="flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600" aria-label="Bem-te-ouvi - Página inicial">
          <img src={logo} alt="" className="w-11 h-11" />
          <span className="font-titulo font-extrabold text-2xl text-primary-800">Bem-te-ouvi</span>
        </Link>
        <ul className="flex items-center gap-1 bg-neutral-100 border border-neutral-200 rounded-full p-1.5">
          {LINKS.map((l) => (
            <li key={l.para}>
              <NavLink to={l.para} end={l.exato} className={classeLink}>
                <Icone nome={l.icone} className="w-4 h-4" />
                {l.rotulo}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
