'use client';

import { useState, useEffect } from 'react';
import { buscarPokemons } from '../services/api';

const coresTipos = {
  grass: 'bg-green-600',
  fire: 'bg-orange-600',
  water: 'bg-blue-600',
  bug: 'bg-lime-600',
  normal: 'bg-stone-500',
  poison: 'bg-purple-600',
  electric: 'bg-yellow-500 text-black',
  ground: 'bg-amber-700',
  fairy: 'bg-pink-500',
  fighting: 'bg-red-700',
  psychic: 'bg-rose-600',
  rock: 'bg-stone-700',
  ghost: 'bg-indigo-700',
  ice: 'bg-cyan-500 text-black',
  dragon: 'bg-indigo-800',
  dark: 'bg-neutral-900',
  steel: 'bg-slate-500',
  flying: 'bg-sky-500',
  bird: 'bg-teal-600',
  '?': 'bg-zinc-700 border border-amber-400/60 text-amber-300',
};

const MISSINGNO_SECRET = {
  id: '000',
  nome: 'MissingNo.',
  isSecret: true,
  descricao:
    'ERRO DE MEMÓRIA #000: Entidade anômala originada de dados residuais na borda de Cinnabar. Altera variáveis de inventário e exibe padrões visuais instáveis quando acessada.',
  formas: [
    {
      id: 'missingno-glitch',
      nomeForma: 'Glitch Clássico',
      isDefault: true,
      altura: '3.0',
      peso: '1590.8',
      imagemUrl: '/missingno.png',
      formaTipos: [{ tipo: { id: 't-unknown', nome: '?' } }],
    },
  ],
};

const VALSTRAX_SECRET = {
  id: '???',
  nome: 'Valstrax',
  isSecret: true,
  descricao:
    'REGISTRO EXTERNO ANÔMALO: Dragão alado de velocidade extrema capaz de canalizar energia dracônica pelas asas como propulsores a jato, cruzando os céus em altitudes elevadíssimas.',
  formas: [
    {
      id: 'valstrax-base',
      nomeForma: 'Modo Propulsor',
      isDefault: true,
      altura: '3.8',
      peso: '280.0',
      imagemUrl: '/valstrax.png',
      formaTipos: [
        { tipo: { id: 't-dragon', nome: 'dragon' } },
        { tipo: { id: 't-flying', nome: 'flying' } },
      ],
    },
  ],
};

const MALAKOR_SECRET = {
  id: 'MK-00',
  nome: 'Malakor',
  isSecret: true,
  descricao:
    'REGISTRO #MK-00: Vestígio espectral de um antigo soberano que perdeu o controle sobre o próprio poder e se condensou em um núcleo instável envolto por uma aura errática.',
  formas: [
    {
      id: 'malakor-aura',
      nomeForma: 'Aura Descontrolada',
      isDefault: true,
      altura: '2.1',
      peso: '190.0',
      imagemUrl: '/malakor.png', // Coloque sua sprite exportada do Piskel em public/malakor.png
      formaTipos: [
        { tipo: { id: 't-ghost', nome: 'ghost' } },
        { tipo: { id: 't-steel', nome: 'steel' } },
      ],
    },
  ],
};

const SEGREDOS_POKEDEX = {
  missingno: MISSINGNO_SECRET,
  '000': MISSINGNO_SECRET,
  valstrax: VALSTRAX_SECRET,
  malakor: MALAKOR_SECRET,
  'mk-00': MALAKOR_SECRET,
};

export default function Home() {
  const [pokemons, setPokemons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [erroImagem, setErroImagem] = useState(false);

  // Pokémon atualmente ativo no visor principal da Pokédex
  const [pokemonAtivo, setPokemonAtivo] = useState(null);
  const [formaIndex, setFormaIndex] = useState(0);

  useEffect(() => {
    async function carregarDados() {
      setLoading(true);
      try {
        // Busca todos os 1025 Pokémon da Pokédex Nacional
        const resultado = await buscarPokemons(1025, 0);
        const lista = resultado.dados || resultado;
        setPokemons(lista);

        if (lista.length > 0) {
          selecionarPokemon(lista[0]);
        }
      } catch (error) {
        console.error('Erro ao carregar Pokédex:', error);
      } finally {
        setLoading(false);
      }
    }

    carregarDados();
  }, []);

  // Seleciona um Pokémon ao clicar na lista da direita ou nos direcionais
  const selecionarPokemon = (pokemon) => {
    setErroImagem(false);
    setPokemonAtivo(pokemon);
    const indexPadrao = pokemon.formas?.findIndex((f) => f.isDefault);
    setFormaIndex(indexPadrao >= 0 ? indexPadrao : 0);
  };

  // Toca o grito oficial do Pokémon ao clicar na imagem da tela
  const tocarGritoPokemon = (id) => {
    if (!id) return;
    const isMissingNo = String(id) === '000';
    const isValstrax = String(id) === '???';
    const isMalakor = String(id) === 'MK-00';

    let pokeId = id;
    let rate = 1.0;

    if (isMissingNo) {
      pokeId = 137; // Porygon distorcido
      rate = 0.6;
    } else if (isValstrax) {
      pokeId = 384; // Rayquaza com impulso
      rate = 1.15;
    } else if (isMalakor) {
      pokeId = 487; // Giratina grave e espectral
      rate = 0.75;
    }

    const audio = new Audio(
      `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${pokeId}.ogg`
    );
    audio.volume = isMissingNo || isValstrax || isMalakor ? 0.5 : 0.4;
    audio.playbackRate = rate;
    audio.play().catch((err) => console.log('Áudio bloqueado pelo navegador:', err));
  };

  // Navegação pelo D-Pad (setas para cima/baixo ou esquerda/direita)
  const navegarPokemon = (direcao) => {
    if (!pokemonAtivo || pokemons.length === 0) return;
    const indexAtual = pokemons.findIndex((p) => p.id === pokemonAtivo.id);
    if (indexAtual === -1) return;

    let novoIndex = indexAtual + direcao;
    if (novoIndex < 0) novoIndex = pokemons.length - 1;
    if (novoIndex >= pokemons.length) novoIndex = 0;

    selecionarPokemon(pokemons[novoIndex]);
  };

  const formaAtual = pokemonAtivo?.formas?.[formaIndex];

  // Filtra a lista da direita e desbloqueia segredos ao digitar a chave exata
  const termoLimpo = busca.toLowerCase().trim();
  const segredoEncontrado = SEGREDOS_POKEDEX[termoLimpo] || null;

  const pokemonsFiltrados = segredoEncontrado
    ? [segredoEncontrado]
    : pokemons.filter((p) => {
        const numFormatado = String(p.id).padStart(3, '0');
        return (
          p.nome.toLowerCase().includes(termoLimpo) ||
          numFormatado.includes(termoLimpo) ||
          String(p.id) === termoLimpo
        );
      });

  useEffect(() => {
    const termo = busca.toLowerCase().trim();
    if (SEGREDOS_POKEDEX[termo]) {
      selecionarPokemon(SEGREDOS_POKEDEX[termo]);
    }
  }, [busca]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans select-none">
      {/* CORPO PRINCIPAL DA POKÉDEX (DUAS ABAS) */}
      <div className="max-w-5xl w-full flex flex-col lg:flex-row shadow-2xl rounded-3xl overflow-hidden border-8 border-red-900 bg-red-600">

        {/* ================= ABA ESQUERDA (VISOR PRINCIPAL & CONTROLES) ================= */}
        <div className="lg:w-1/2 p-6 flex flex-col justify-between border-b-8 lg:border-b-0 lg:border-r-8 border-red-800 relative">

          {/* Topo: Lente Grande Azul + LEDs */}
          <div className="flex items-start gap-4 pb-4 border-b-4 border-red-800">
            <div className="w-16 h-16 rounded-full bg-sky-400 border-4 border-white shadow-lg flex items-center justify-center relative shrink-0">
              <div className="w-5 h-5 bg-white/80 rounded-full absolute top-2 left-2.5"></div>
            </div>
            <div className="flex gap-2.5 mt-1">
              <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-950 shadow-inner"></span>
              <span className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-yellow-800 shadow-inner"></span>
              <span className="w-4 h-4 rounded-full bg-green-500 border-2 border-green-900 shadow-inner"></span>
            </div>
            <div className="ml-auto text-right">
              <span className="text-xs font-black tracking-widest text-red-200 uppercase block">
                ALL DEX
              </span>
              <span className="text-white font-extrabold text-sm">
                KINKDEX
              </span>
            </div>
          </div>

          {/* Moldura Branca da Tela Principal */}
          <div className="bg-slate-200 rounded-2xl rounded-bl-[45px] p-5 my-5 border-4 border-slate-400 shadow-inner">
            {/* Dois LEDs vermelhos pequenos acima da tela */}
            <div className="flex justify-center gap-3 mb-3">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-red-900"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 border border-red-900"></span>
            </div>

            {/* Tela Digital Interna */}
            <div className="bg-slate-900 rounded-xl p-3 min-h-[290px] flex flex-col items-center justify-center relative border-4 border-slate-700 overflow-hidden">
              {loading ? (
                <p className="text-emerald-400 font-mono text-sm animate-pulse">
                  INICIALIZANDO SISTEMA...
                </p>
              ) : pokemonAtivo ? (
                <>
                  {/* Número e Nome no topo da tela */}
                  <div
                    className={`w-full flex justify-between items-center font-mono text-sm mb-1 ${
                      pokemonAtivo.isSecret ? 'text-amber-400 animate-pulse' : 'text-emerald-400'
                    }`}
                  >
                    <span>#{String(pokemonAtivo.id).padStart(3, '0')}</span>
                    <span className="uppercase font-bold text-white tracking-wider">
                      {pokemonAtivo.nome}
                    </span>
                  </div>

                  {formaAtual?.imagemUrl && !erroImagem ? (
                    <img
                      src={formaAtual.imagemUrl}
                      alt={pokemonAtivo.nome}
                      onClick={() => tocarGritoPokemon(pokemonAtivo.id)}
                      onError={() => setErroImagem(true)}
                      title="Clique para ouvir o som!"
                      style={{
                        imageRendering: pokemonAtivo.id === 'MK-00' ? 'auto' : 'pixelated',
                      }}
                      className={`w-56 h-48 object-contain my-0.5 hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer ${
                        pokemonAtivo.id === 'MK-00'
                          ? 'drop-shadow-[0_0_16px_rgba(168,85,247,0.55)] animate-pulse'
                          : 'drop-shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                      }`}
                    />
                  ) : pokemonAtivo?.isSecret ? (
                    <div
                      onClick={() => tocarGritoPokemon(pokemonAtivo.id)}
                      title="Clique para disparar o som de erro!"
                      className="w-52 h-44 my-1 bg-slate-950 border-2 border-amber-400 rounded-md p-2 flex flex-col justify-between cursor-pointer hover:scale-105 transition overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-1 h-28">
                        <div className="bg-slate-200 animate-pulse"></div>
                        <div className="bg-amber-400"></div>
                        <div className="bg-slate-600 animate-pulse"></div>
                        <div className="bg-red-500"></div>
                        <div className="bg-slate-400"></div>
                        <div className="bg-slate-200 animate-pulse"></div>
                        <div className="bg-amber-300"></div>
                        <div className="bg-slate-700"></div>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-amber-400 text-center tracking-widest">
                        0x00 // CORRUPTED
                      </span>
                    </div>
                  ) : (
                    <div className="w-52 h-48 flex items-center justify-center text-slate-500 font-mono text-xs">
                      SEM IMAGEM
                    </div>
                  )}

                  {/* Badges de Tipos */}
                  <div className="flex gap-2 mt-2">
                    {formaAtual?.formaTipos?.map((ft) => {
                      const nomeTipo = ft.tipo.nome.toLowerCase();
                      const cor = coresTipos[nomeTipo] || 'bg-gray-600';
                      return (
                        <span
                          key={ft.tipo.id}
                          className={`px-3 py-0.5 rounded text-xs font-bold uppercase text-white tracking-wider ${cor}`}
                        >
                          {ft.tipo.nome}
                        </span>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-slate-400 font-mono text-sm">
                  SELECIONE UM POKÉMON
                </p>
              )}
            </div>

            {/* Base da Moldura Branca (Botão Vermelho + Alto-falante) */}
            <div className="flex items-center justify-between mt-3 px-2">
              <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-red-900 shadow"></div>
              <div className="space-y-1">
                <div className="w-10 h-1 bg-slate-500 rounded"></div>
                <div className="w-10 h-1 bg-slate-500 rounded"></div>
                <div className="w-10 h-1 bg-slate-500 rounded"></div>
              </div>
            </div>
          </div>

          {/* Controles Inferiores (Botão + Visor Verde + D-Pad em Cruz) */}
          <div className="flex items-center justify-between gap-4 pt-2">
            {/* Botão circular escuro */}
            <button
              onClick={() => navegarPokemon(1)}
              title="Próximo Pokémon"
              className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 active:scale-95 border-4 border-slate-950 shadow-lg cursor-pointer transition shrink-0"
            />

            {/* Mini Visor Verde de Medidas (Altura / Peso) */}
            <div className="bg-emerald-500 border-4 border-emerald-800 rounded-lg px-4 py-2 font-mono text-xs font-bold text-slate-950 shadow-inner flex-1 text-center">
              {formaAtual ? (
                <div className="flex justify-around">
                  <span>ALT: {formaAtual.altura}m</span>
                  <span>PESO: {formaAtual.peso}kg</span>
                </div>
              ) : (
                <span>---</span>
              )}
            </div>

            {/* D-Pad (Direcional em Cruz Funcional) */}
            <div className="grid grid-cols-3 w-24 h-24 shrink-0">
              <div></div>
              <button
                onClick={() => navegarPokemon(-1)}
                className="bg-slate-800 hover:bg-slate-700 active:bg-slate-950 rounded-t-md border-t-2 border-x-2 border-slate-950 text-white font-bold flex items-center justify-center cursor-pointer"
              >
                ▲
              </button>
              <div></div>
              <button
                onClick={() => navegarPokemon(-1)}
                className="bg-slate-800 hover:bg-slate-700 active:bg-slate-950 rounded-l-md border-y-2 border-l-2 border-slate-950 text-white font-bold flex items-center justify-center cursor-pointer"
              >
                ◀
              </button>
              <div className="bg-slate-800 flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-slate-700"></div>
              </div>
              <button
                onClick={() => navegarPokemon(1)}
                className="bg-slate-800 hover:bg-slate-700 active:bg-slate-950 rounded-r-md border-y-2 border-r-2 border-slate-950 text-white font-bold flex items-center justify-center cursor-pointer"
              >
                ▶
              </button>
              <div></div>
              <button
                onClick={() => navegarPokemon(1)}
                className="bg-slate-800 hover:bg-slate-700 active:bg-slate-950 rounded-b-md border-b-2 border-x-2 border-slate-950 text-white font-bold flex items-center justify-center cursor-pointer"
              >
                ▼
              </button>
              <div></div>
            </div>
          </div>
        </div>

        {/* ================= ABA DIREITA (DESCRIÇÃO, FORMAS E LISTA CLICÁVEL) ================= */}
        <div className="lg:w-1/2 p-6 bg-red-600 flex flex-col justify-between gap-4">

          {/* Tela Digital Superior Direita (Descrição da Pokédex) */}
          <div className="bg-slate-900 border-4 border-slate-700 rounded-xl p-4 text-emerald-400 font-mono text-xs leading-relaxed h-28 overflow-y-auto shadow-inner">
            {pokemonAtivo ? (
              <>
                <p
                  className={`font-bold mb-1 uppercase ${
                    pokemonAtivo.isSecret ? 'text-amber-400 animate-pulse' : 'text-sky-400'
                  }`}
                >
                  {pokemonAtivo.isSecret
                    ? '> [ALERTA] ARQUIVO SECRETO DESBLOQUEADO!'
                    : `> REGISTRO #${String(pokemonAtivo.id).padStart(3, '0')} - ${pokemonAtivo.nome}`}
                </p>
                <p>{pokemonAtivo.descricao}</p>
              </>
            ) : (
              <p>&gt; AGUARDANDO SELEÇÃO DE ESPÉCIE...</p>
            )}
          </div>

          {/* Seletor de Formas (Botões Azuis Clássicos da Pokédex) */}
          {pokemonAtivo?.formas?.length > 1 && (
            <div>
              <span className="text-[11px] font-black uppercase text-red-100 tracking-wider block mb-1.5">
                Variedades / Formas Disponíveis:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {pokemonAtivo.formas.map((f, idx) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setErroImagem(false);
                      setFormaIndex(idx);
                    }}
                    className={`py-1.5 px-2 rounded text-[11px] font-extrabold uppercase tracking-tight transition cursor-pointer border-b-4 ${
                      formaIndex === idx
                        ? 'bg-amber-400 border-amber-600 text-slate-900'
                        : 'bg-sky-500 hover:bg-sky-400 border-sky-700 text-white'
                    }`}
                  >
                    {f.nomeForma}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Campo de Busca Integrado */}
          <div>
            <input
              type="text"
              placeholder="Filtrar espécie por nome ou número..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-slate-800 text-emerald-400 placeholder-slate-500 font-mono text-sm border-2 border-slate-700 focus:outline-none focus:border-sky-400"
            />
          </div>

          {/* Lista Interativa de Pokémon (Estilo Cartucho / Tela de Seleção) */}
          <div className="bg-slate-900 border-4 border-slate-700 rounded-xl p-2 h-64 overflow-y-auto space-y-1.5 shadow-inner">
            {pokemonsFiltrados.map((p) => {
              const isSelected = pokemonAtivo?.id === p.id && pokemonAtivo?.nome === p.nome;
              return (
                <button
                  key={`${p.id}-${p.nome}`}
                  onClick={() => selecionarPokemon(p)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-mono text-sm transition cursor-pointer text-left ${
                    isSelected
                      ? 'bg-sky-500 text-white font-bold shadow'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={isSelected ? 'text-sky-100' : 'text-slate-500'}>
                      #{String(p.id).padStart(3, '0')}
                    </span>
                    <span className="capitalize">{p.nome}</span>
                  </div>
                  <span className="text-xs">
                    {isSelected ? '◀ ATIVO' : 'VER'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Dois Visores Pretos Inferiores Clássicos */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-slate-900 border-2 border-slate-700 rounded-lg py-2 px-3 text-center font-mono text-xs text-slate-400">
              TOTAL POKEDEX: <strong className="text-white">{pokemons.length}</strong>
            </div>
            <div className="bg-slate-900 border-2 border-slate-700 rounded-lg py-2 px-3 text-center font-mono text-xs text-slate-400">
              FORMA: <strong className="text-amber-400 uppercase">{formaAtual?.nomeForma || 'PADRÃO'}</strong>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}