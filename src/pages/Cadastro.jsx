// TELA 2: formulário de cadastro (/cadastro) e de edição (/editar/:id), com foto e áudio opcionais.
import { useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Campo from '../components/Campo.jsx';
import Icone from '../components/Icone.jsx';
import Spinner from '../components/Spinner.jsx';
import { useToast } from '../components/Toast.jsx';
import { useAves } from '../hooks/useAves.js';
import { atualizarAve, salvarAve } from '../servicos/avesService.js';
import { verificarAudio } from '../servicos/verificadorAudio.js';
import { prepararImagem } from '../servicos/imagem.js';
import { BIOMAS } from '../dominio/biomas.js';
import { CAMPOS, hojeISO, validarArquivoImagem, validarCampo, validarFormulario } from '../dominio/validacao.js';

const VAZIO = { nome: '', bioma: '', data: '', local: '', nota: '', audio: '' };

export default function Cadastro() {
  const { id } = useParams();
  return id ? <Edicao id={id} /> : <Formulario />;
}

// Busca o registro a editar e entrega ao formulário já preenchido
function Edicao({ id }) {
  const { aves, carregando } = useAves();
  if (carregando) return <Spinner texto="Carregando registro..." />;

  const ave = aves.find((a) => String(a.id) === id);
  if (!ave) {
    return (
      <section className="max-w-3xl mx-auto bg-neutral-100 p-6 sm:p-8 rounded-3xl border border-neutral-200 space-y-4">
        <h1 className="text-2xl font-bold text-primary-950">Registro não encontrado</h1>
        <p className="text-neutral-600">Esse registro pode ter sido apagado. Volte à lista e escolha outro.</p>
        <Link to="/" className="btn-primario">Voltar à lista</Link>
      </section>
    );
  }
  return <Formulario aveInicial={ave} />;
}

function Formulario({ aveInicial }) {
  const editando = Boolean(aveInicial);
  const [valores, setValores] = useState(() =>
    aveInicial ? Object.fromEntries(CAMPOS.map((c) => [c, aveInicial[c] ?? ''])) : VAZIO);
  const [erros, setErros] = useState({});
  const [imagem, setImagem] = useState(aveInicial?.imagem ?? '');
  const [chaveImagem, setChaveImagem] = useState(0); // troca a chave para limpar o campo de arquivo
  const [lendoImagem, setLendoImagem] = useState(false);
  const campoImagem = useRef(null);
  const [etapa, setEtapa] = useState(''); // '', 'verificando' ou 'salvando'
  const { notificar } = useToast();
  const navegar = useNavigate();
  const ocupado = etapa !== '' || lendoImagem;

  const alterar = (campo) => (e) => setValores((v) => ({ ...v, [campo]: e.target.value }));
  const validarAoSair = (campo) => () => setErros((e) => ({ ...e, [campo]: validarCampo(campo, valores[campo]) }));
  const props = (campo) => ({ value: valores[campo], onChange: alterar(campo), onBlur: validarAoSair(campo), erro: erros[campo] });

  function removerImagem(mensagemErro = '') {
    setImagem('');
    setChaveImagem((k) => k + 1);
    setErros((e) => ({ ...e, imagem: mensagemErro }));
  }

  async function escolherImagem(evento) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;

    const erro = validarArquivoImagem(arquivo);
    if (erro) {
      removerImagem(erro);
      return;
    }

    setLendoImagem(true);
    try {
      setImagem(await prepararImagem(arquivo));
      setErros((e) => ({ ...e, imagem: '' }));
    } catch {
      removerImagem('Não foi possível ler esta imagem. Tente outro arquivo.');
    } finally {
      setLendoImagem(false);
    }
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (ocupado) return;

    const novosErros = validarFormulario(valores);
    setErros((e) => ({ ...novosErros, imagem: e.imagem }));
    const primeiro = CAMPOS.find((c) => novosErros[c]);
    if (primeiro) {
      document.getElementById(primeiro)?.focus();
      return;
    }

    // Link novo ou alterado: só salva se o áudio realmente carregar
    const link = valores.audio.trim();
    if (link && link !== (aveInicial?.audio ?? '')) {
      setEtapa('verificando');
      const funciona = await verificarAudio(link);
      if (!funciona) {
        setEtapa('');
        setErros((e) => ({ ...e, audio: 'Não foi possível carregar este áudio. Confira o link e a conexão, ou deixe o campo em branco.' }));
        document.getElementById('audio')?.focus();
        return;
      }
    }

    setEtapa('salvando');
    const preenchidos = {};
    CAMPOS.forEach((c) => { const v = valores[c].trim(); if (v) preenchidos[c] = v; });
    if (imagem) preenchidos.imagem = imagem;

    let resultado;
    if (editando) {
      // Mantém os demais dados do registro; áudio e foto vêm só do formulário (assim podem ser removidos)
      const { audio, imagem: fotoAntiga, ...resto } = aveInicial;
      resultado = await atualizarAve({ ...resto, ...preenchidos });
    } else {
      resultado = await salvarAve({ id: Date.now(), ...preenchidos });
    }

    if (!resultado.api && !resultado.local) {
      setEtapa('');
      notificar('Não foi possível salvar o registro. Verifique a conexão e o espaço de armazenamento.', 'erro');
      return;
    }
    if (resultado.api && resultado.local) notificar(editando ? 'Registro atualizado com sucesso!' : 'Observação cadastrada com sucesso!');
    else if (resultado.api) notificar('Dados enviados ao servidor, mas não couberam no armazenamento deste computador.', 'aviso');
    else notificar(editando ? 'Alterações salvas neste computador, mas o servidor não respondeu.' : 'Observação salva neste computador, mas o servidor não respondeu.', 'aviso');
    navegar(editando ? `/detalhes/${encodeURIComponent(aveInicial.id)}` : '/');
  }

  const textoBotao =
    etapa === 'verificando' ? 'Verificando áudio...'
    : etapa === 'salvando' ? 'Salvando...'
    : lendoImagem ? 'Preparando foto...'
    : editando ? 'Salvar alterações' : 'Salvar registro';

  return (
    <section className="max-w-3xl mx-auto bg-neutral-100 p-6 sm:p-8 rounded-3xl border border-neutral-200" aria-labelledby="titulo-cadastro">
      <h1 id="titulo-cadastro" className="text-2xl font-bold mb-2 text-primary-950">{editando ? 'Editar registro' : 'Novo registro de observação'}</h1>
      <p className="text-sm text-neutral-600 mb-6">Campos com <span className="text-erro-700 font-bold" aria-hidden="true">*</span><span className="sr-only">asterisco</span> são obrigatórios. Os erros aparecem abaixo de cada campo.</p>

      <form noValidate onSubmit={enviar} className="space-y-6">
        <Campo id="nome" rotulo="Nome popular ou científico" obrigatorio placeholder="Ex: Sabiá-laranja (Turdus rufiventris)" autoComplete="off" {...props('nome')} />
        <Campo id="bioma" rotulo="Bioma" obrigatorio como="select" {...props('bioma')}>
          <option value="">Selecione um bioma</option>
          {BIOMAS.map((b) => <option key={b} value={b}>{b}</option>)}
        </Campo>
        <Campo id="data" rotulo="Data da observação" obrigatorio type="date" max={hojeISO()} {...props('data')} />
        <Campo id="local" rotulo="Município ou localidade" obrigatorio placeholder="Ex: Passo Fundo - RS" {...props('local')} />
        <Campo id="nota" rotulo="Notas de campo e comportamento" obrigatorio como="textarea" rows={4} ajuda="Entre 5 e 1000 caracteres." placeholder="Descreva o som, o comportamento ou as condições do local" {...props('nota')} />

        <div>
          {/* O campo de arquivo nativo fica escondido: só o botão abre a janela de escolha */}
          <span id="rotulo-imagem" className="rotulo">Foto da ave (opcional)</span>
          <input
            key={chaveImagem}
            ref={campoImagem}
            id="imagem"
            name="imagem"
            type="file"
            className="hidden"
            tabIndex={-1}
            accept="image/jpeg,image/png,image/webp"
            onChange={escolherImagem}
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="btn-primario !py-2"
              onClick={() => campoImagem.current?.click()}
              disabled={ocupado}
              aria-labelledby="rotulo-imagem botao-imagem"
              aria-describedby={['ajuda-imagem', erros.imagem && 'erro-imagem'].filter(Boolean).join(' ')}
            >
              <Icone nome="imagem" />
              <span id="botao-imagem">{imagem ? 'Trocar foto' : 'Escolher foto'}</span>
            </button>
            <span className="text-sm text-neutral-600">{imagem ? 'Foto selecionada' : 'Nenhuma foto escolhida'}</span>
          </div>
          <p id="ajuda-imagem" className="text-xs text-neutral-600 mt-1">JPG, PNG ou WebP, até 5 MB. A foto é reduzida automaticamente.</p>
          {erros.imagem && <p id="erro-imagem" className="msg-erro" role="alert">{erros.imagem}</p>}
          {imagem && (
            <div className="flex items-center gap-4 mt-3">
              <img src={imagem} alt="Pré-visualização da foto escolhida" className="w-28 h-28 object-contain bg-neutral-100 rounded-lg border border-neutral-200" />
              <button type="button" onClick={() => removerImagem()} className="btn-secundario">
                <Icone nome="lixeira" />
                Remover foto
              </button>
            </div>
          )}
        </div>

        <Campo id="audio" rotulo="Link da gravação (opcional)" type="url" ajuda="Cole o link direto do arquivo, terminando em .mp3, .ogg ou .wav. O link é testado antes de salvar." placeholder="https://.../canto.mp3" autoComplete="off" {...props('audio')} />

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-5 border-t border-neutral-200">
          <Link to={editando ? `/detalhes/${encodeURIComponent(aveInicial.id)}` : '/'} className="btn-secundario">Cancelar</Link>
          <button type="submit" className="btn-primario" disabled={ocupado}>
            <Icone nome={ocupado ? 'atualizar' : 'salvar'} className={ocupado ? 'w-4 h-4 animate-spin' : 'w-4 h-4'} />
            {textoBotao}
          </button>
        </div>
      </form>
    </section>
  );
}
