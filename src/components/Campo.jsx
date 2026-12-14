import Icone from './Icone.jsx';

// Campo de formulário reutilizável: rótulo visível, ajuda e erro ligados por aria.
// Com a propriedade "icone", mostra um ícone dentro do campo (ex.: lupa na pesquisa).
export default function Campo({ id, rotulo, obrigatorio = false, erro = '', ajuda, icone, como = 'input', children, ...resto }) {
  const Tag = como;
  const descricao = [ajuda && `ajuda-${id}`, erro && `erro-${id}`].filter(Boolean).join(' ') || undefined;

  return (
    <div>
      <label htmlFor={id} className="rotulo">
        {rotulo}
        {obrigatorio && <span className="text-erro-700" aria-hidden="true"> *</span>}
      </label>
      <div className="relative">
        {icone && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600 pointer-events-none">
            <Icone nome={icone} className="w-5 h-5" />
          </span>
        )}
        <Tag
          id={id}
          name={id}
          className={`campo ${icone ? 'pl-12' : ''} ${erro ? 'border-erro-600' : ''} ${como === 'textarea' ? 'resize-y' : ''}`}
          aria-required={obrigatorio}
          aria-invalid={Boolean(erro)}
          aria-describedby={descricao}
          {...resto}
        >
          {children}
        </Tag>
      </div>
      {ajuda && <p id={`ajuda-${id}`} className="text-xs text-neutral-600 mt-1">{ajuda}</p>}
      {erro && <p id={`erro-${id}`} className="msg-erro" role="alert">{erro}</p>}
    </div>
  );
}
