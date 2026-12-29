import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Clock3, Trophy, RotateCcw, Shuffle } from 'lucide-react';

const CATEGORIES = [
  // Pessoas e nomes (15)
  'Top 3 Jorges', 'Top 3 Pedros', 'Top 3 Joãos', 'Top 3 Marias', 'Top 3 Marianas',
  'Top 3 atores brasileiros', 'Top 3 atrizes brasileiras', 'Top 3 jogadores de futebol', 'Top 3 cantores brasileiros', 'Top 3 cantoras brasileiras',
  'Top 3 pessoas famosas chamadas Ana', 'Top 3 personagens com nome próprio', 'Top 3 apresentadores de TV', 'Top 3 influenciadores brasileiros', 'Top 3 pessoas históricas',
  // Música (15)
  'Top 3 bandas brasileiras', 'Top 3 bandas internacionais', 'Top 3 músicas românticas', 'Top 3 músicas de sofrência', 'Top 3 cantores sertanejos',
  'Top 3 artistas de pagode', 'Top 3 artistas de forró', 'Top 3 artistas de funk', 'Top 3 músicas dos anos 2000', 'Top 3 músicas para cantar no karaokê',
  'Top 3 músicas com nome de mulher no título', 'Top 3 trilhas sonoras de filmes', 'Top 3 álbuns musicais', 'Top 3 artistas que já ganharam Grammy', 'Top 3 músicas que todo mundo conhece',
  // Esportes (12)
  'Top 3 clubes brasileiros de futebol', 'Top 3 seleções de futebol', 'Top 3 jogadores brasileiros', 'Top 3 jogadores internacionais', 'Top 3 pilotos de Fórmula 1',
  'Top 3 esportes olímpicos', 'Top 3 atletas olímpicos brasileiros', 'Top 3 equipes da NBA', 'Top 3 estádios de futebol', 'Top 3 modalidades de luta',
  'Top 3 tenistas', 'Top 3 esportes praticados na água',
  // Entretenimento (15)
  'Top 3 filmes de comédia', 'Top 3 filmes de ação', 'Top 3 filmes de terror', 'Top 3 filmes brasileiros', 'Top 3 séries famosas',
  'Top 3 desenhos animados', 'Top 3 personagens da Disney', 'Top 3 super-heróis', 'Top 3 vilões de filmes', 'Top 3 reality shows',
  'Top 3 novelas brasileiras', 'Top 3 plataformas de streaming', 'Top 3 personagens de sitcom', 'Top 3 franquias de cinema', 'Top 3 programas de televisão',
  // Conhecimentos gerais (15)
  'Top 3 países da América do Sul', 'Top 3 países da Europa', 'Top 3 capitais brasileiras', 'Top 3 cidades turísticas do Brasil', 'Top 3 idiomas mais falados',
  'Top 3 animais mamíferos', 'Top 3 animais marinhos', 'Top 3 aves', 'Top 3 planetas do Sistema Solar', 'Top 3 elementos químicos',
  'Top 3 invenções importantes', 'Top 3 comidas típicas brasileiras', 'Top 3 frutas', 'Top 3 marcas de carros', 'Top 3 redes de fast-food',
  // Para dificultar (13)
  'Top 3 palavras com cinco letras', 'Top 3 países que começam com A', 'Top 3 cidades que começam com S', 'Top 3 animais que começam com C', 'Top 3 personagens que usam óculos',
  'Top 3 filmes com números no título', 'Top 3 bandas com nome de uma palavra', 'Top 3 profissões que usam uniforme', 'Top 3 coisas que encontramos numa cozinha', 'Top 3 objetos que cabem no bolso',
  'Top 3 coisas que têm rodas', 'Top 3 coisas que encontramos numa praia', 'Top 3 palavras que rimam com amor',
  // Disputa / diversão (15)
  'Top 3 motivos para chegar atrasado', 'Top 3 desculpas esfarrapadas', 'Top 3 coisas que dão medo', 'Top 3 coisas que levam para uma ilha deserta', 'Top 3 presentes de aniversário',
  'Top 3 coisas que não podem faltar numa festa', 'Top 3 comidas de domingo', 'Top 3 coisas que fazemos quando estamos com sono', 'Top 3 motivos para rir', 'Top 3 coisas que irritam no dia a dia',
  'Top 3 lugares para um encontro', 'Top 3 coisas que levam para uma viagem', 'Top 3 aplicativos de celular', 'Top 3 memes ou bordões famosos', 'Top 3 coisas que todo mundo já perdeu'
];

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const clean = (value) => value.trim().toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const blankAnswers = ['', '', ''];

export default function Top3Game({ onBack }) {
  const [deck, setDeck] = useState(() => shuffle(CATEGORIES));
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState('intro'); // intro, answer-mari, pass-jota, answer-jota, reveal, finished
  const [answers, setAnswers] = useState({ Mari: [...blankAnswers], JotaV: [...blankAnswers] });
  const [scores, setScores] = useState({ Mari: 0, JotaV: 0 });
  const [history, setHistory] = useState([]);
  const [seconds, setSeconds] = useState(60);
  const [championship, setChampionship] = useState(1);
  const timerRef = useRef(null);
  const category = deck[round];
  const activePlayer = phase === 'answer-mari' ? 'Mari' : phase === 'answer-jota' ? 'JotaV' : null;

  useEffect(() => {
    if (!activePlayer) return undefined;
    setSeconds(60);
    timerRef.current = setInterval(() => setSeconds(value => {
      if (value <= 1) {
        clearInterval(timerRef.current);
        setTimeout(() => finishTurn(activePlayer, true), 0);
        return 0;
      }
      return value - 1;
    }), 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  function finishTurn(player, timedOut = false) {
    clearInterval(timerRef.current);
    if (player === 'Mari') setPhase('pass-jota');
    else revealRound();
  }

  function updateAnswer(player, index, value) {
    setAnswers(old => ({ ...old, [player]: old[player].map((answer, i) => i === index ? value : answer) }));
  }

  function revealRound() {
    const mari = answers.Mari.map(clean).filter(Boolean);
    const jota = answers.JotaV.map(clean).filter(Boolean);
    const mariUnique = [...new Set(mari)];
    const jotaUnique = [...new Set(jota)];
    const repeated = new Set(mariUnique.filter(item => jotaUnique.includes(item)));
    const mariPoints = mariUnique.filter(item => !repeated.has(item)).length;
    const jotaPoints = jotaUnique.filter(item => !repeated.has(item)).length;
    const entry = { number: round + 1, category, mariAnswers: [...answers.Mari], jotaAnswers: [...answers.JotaV], mariPoints, jotaPoints, repeated: [...repeated] };
    setHistory(old => [...old, entry]);
    setScores(old => ({ Mari: old.Mari + mariPoints, JotaV: old.JotaV + jotaPoints }));
    setPhase('reveal');
  }

  function startRound() {
    if (round >= deck.length) {
      setDeck(shuffle(CATEGORIES));
      setRound(0);
    }
    setAnswers({ Mari: [...blankAnswers], JotaV: [...blankAnswers] });
    setPhase('answer-mari');
  }

  function nextRound() {
    if (round + 1 >= deck.length) setPhase('finished');
    else { setRound(value => value + 1); setAnswers({ Mari: [...blankAnswers], JotaV: [...blankAnswers] }); setPhase('intro'); }
  }

  function newChampionship() {
    clearInterval(timerRef.current);
    setChampionship(value => value + 1);
    setDeck(shuffle(CATEGORIES)); setRound(0); setScores({ Mari: 0, JotaV: 0 }); setHistory([]); setAnswers({ Mari: [...blankAnswers], JotaV: [...blankAnswers] }); setPhase('intro');
  }

  const winner = scores.Mari === scores.JotaV ? 'Empate' : scores.Mari > scores.JotaV ? 'Mari' : 'JotaV';

  return <div className="termo-page top3-page">
    <div className="termo-intro">
      <button className="secondary-btn" onClick={onBack}><ArrowLeft size={16}/> Voltar aos jogos</button>
      <p className="eyebrow">DESAFIO DE REPERTÓRIO</p>
      <h1>Top 3</h1>
      <p>Uma categoria, três respostas e 60 segundos para mostrar quem sabe mais.</p>
    </div>

    <div className="termo-panel">
      <div className="termo-score"><span>Campeonato {championship}</span><strong>Mari {scores.Mari} × {scores.JotaV} JotaV</strong><small>{history.length} rodada(s) concluída(s)</small></div>

      {phase === 'intro' && <div className="top3-center">
        <span className="eyebrow">RODADA {round + 1} DE {CATEGORIES.length}</span>
        <h2>{category}</h2>
        <p>Mari começa. Você terá 60 segundos para escrever três respostas. JotaV não poderá ver suas escolhas.</p>
        <button className="primary-btn" onClick={() => setPhase('answer-mari')}>Começar rodada</button>
      </div>}

      {activePlayer && <div className="top3-turn">
        <div className="top3-timer"><Clock3 size={19}/><strong>{String(seconds).padStart(2, '0')}s</strong></div>
        <span className="eyebrow">VEZ DE {activePlayer.toUpperCase()}</span>
        <h2>{category}</h2>
        <p>Escreva suas três respostas antes que o tempo acabe.</p>
        {answers[activePlayer].map((answer, index) => <label className="top3-answer" key={`${activePlayer}-${index}`}><span>{index + 1}</span><input value={answer} onChange={event => updateAnswer(activePlayer, index, event.target.value)} placeholder={`Resposta ${index + 1}`} autoComplete="off" /></label>)}
        <button className="primary-btn" onClick={() => finishTurn(activePlayer)}>Concluir respostas</button>
      </div>}

      {phase === 'pass-jota' && <div className="top3-center">
        <span className="eyebrow">TROCA DE JOGADOR</span><h2>Agora é a vez de JotaV!</h2>
        <p>Passe o celular. As respostas de Mari estão escondidas. JotaV terá seus próprios 60 segundos.</p>
        <button className="primary-btn" onClick={() => setPhase('answer-jota')}>Estou pronto</button>
      </div>}

      {phase === 'reveal' && <div className="top3-reveal">
        <span className="eyebrow">RESPOSTAS REVELADAS</span><h2>{category}</h2>
        <div className="top3-reveal-grid">
          {['Mari', 'JotaV'].map(player => <article className="top3-player-result" key={player}><h3>{player}</h3><ol>{answers[player].map((answer, index) => <li key={index}>{answer.trim() || '—'}</li>)}</ol><strong>{history[history.length - 1]?.[player === 'Mari' ? 'mariPoints' : 'jotaPoints'] ?? 0} ponto(s)</strong></article>)}
        </div>
        {history[history.length - 1]?.repeated.length > 0 && <p className="top3-repeat-note">Respostas repetidas não pontuaram para nenhum dos dois: {history[history.length - 1].repeated.join(', ')}.</p>}
        <div className="top3-scoreline"><strong>Mari {scores.Mari} × {scores.JotaV} JotaV</strong></div>
        <button className="primary-btn" onClick={nextRound}>{round + 1 >= deck.length ? 'Ver resultado do campeonato' : 'Próxima rodada'}</button>
      </div>}

      {phase === 'finished' && <div className="top3-center">
        <Trophy size={34}/><span className="eyebrow">FIM DO CAMPEONATO</span><h2>{winner === 'Empate' ? 'Terminou empatado!' : `${winner} venceu!`}</h2>
        <p>Placar final: Mari {scores.Mari} × {scores.JotaV} JotaV.</p>
        <button className="primary-btn" onClick={newChampionship}><RotateCcw size={16}/> Novo campeonato</button>
      </div>}

      <div className="top3-history">
        <h3>Histórico desta partida</h3>
        {history.length === 0 ? <p>As rodadas concluídas aparecerão aqui.</p> : history.map(item => <div className="top3-history-row" key={item.number}><span>#{item.number} · {item.category}</span><strong>{item.mariPoints} × {item.jotaPoints}</strong></div>)}
      </div>
    </div>
    <p className="top3-coming-soon">Em breve, outros jogos.</p>
  </div>;
}
