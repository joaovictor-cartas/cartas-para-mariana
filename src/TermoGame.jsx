
import React, { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, Trophy, BookOpen } from 'lucide-react';
import wordsText from './termo-words.txt?raw';

const normalize = (value = '') =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Mantém as entradas originalmente em minúsculas,
// evitando nomes próprios que aparecem com inicial maiúscula.
const VALID_WORDS = new Set(
  wordsText
    .split(/\r?\n/)
    .map(word => word.trim())
    .filter(word => word === word.toLowerCase())
    .map(normalize)
    .filter(word => /^[a-z]{5}$/.test(word))
);

const ANSWERS = [
  'abalo','abana','abate','abeto','abrir','abuso','acaso','aceno',
  'aceso','achar','acima','adeus','afeto','agora','ajuda','amado',
  'amiga','amigo','amora','amplo','andar','anexo','antes','anzol',
  'apaga','apelo','apoio','arame','areia','arena','aroma','arroz',
  'assar','astro','ativo','autor','aviso','azedo','bacia','baixa',
  'baixo','balde','banco','banda','banho','barba','barra','barro',
  'basta','bater','batom','beber','beijo','beira','bicho','bloco',
  'blusa','boato','bolsa','bolso','bomba','bonde','borda','brasa',
  'bravo','breve','briga','brisa','broto','burro','busca','busto',
  'cabra','cacho','cacto','caixa','calma','calor','campo','canto',
  'capaz','carne','carro','carta','casal','casar','casco','causa',
  'certo','chuva','ciclo','cinco','cinto','claro','clima','colar',
  'comer','conta','coral','corpo','corte','crime','crise','curar',
  'curso','dente','desde','dores','drama','ducha','duplo','ecoar',
  'edita','eleva','elite','entra','envio','errar','escola','esgoto',
  'falar','falta','fardo','fauna','feira','feito','feliz','ferro',
  'festa','filho','final','firme','folha','fonte','forca','forma',
  'forte','fraco','frase','freio','fruta','fundo','furar','gasto',
  'gente','geral','globo','gosto','grato','grave','grito','grupo',
  'haver','hiena','homem','honra','hotel','humor','idade','ideal',
  'ideia','igual','irado','irmao','jaula','jeito','jogar','jovem',
  'junto','justo','largo','leite','letra','livro','local','lugar',
  'magia','maior','malha','manda','manto','marca','marco','medir',
  'menor','mente','mesmo','metal','metro','miolo','mirar','moeda',
  'morro','morte','mudar','muito','mundo','mural','musgo','nadar',
  'navio','negra','negro','nervo','ninho','nobre','noite','nuvem',
  'obras','olhar','olhos','ontem','ordem','ouvir','pacto','padre',
  'pagar','papel','parar','parte','parto','passe','pasta','pausa',
  'peito','perda','perto','pesca','piano','pilar','pista','plano',
  'pleno','pobre','poder','poema','ponto','pouco','praia','prato',
  'prazo','preto','prima','primo','prosa','prova','quase','queda',
  'raiva','ramal','rapaz','rasgo','reino','remar','resto','risco',
  'ritmo','rocha','rosto','roupa','saber','sabor','salto','saque',
  'selva','senha','senso','serra','serve','servo','sinal','sobre',
  'sonho','sorte','suave','sulco','susto','talha','tampa','tanto',
  'tarde','tecla','tecer','temor','tempo','tenso','termo','terra',
  'teste','texto','tigre','tinta','tirar','tocar','torre','trama',
  'treco','trevo','tribo','trigo','trono','tropa','troca','troco',
  'turno','valor','velho','verde','vidro','vigor','vinho','viral',
  'virar','volta','volto','votar','zebra'
].map(normalize).filter(word => VALID_WORDS.has(word));

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function evaluateGuess(guess, answer) {
  const result = Array(5).fill('absent');
  const remaining = answer.split('');

  guess.split('').forEach((letter, index) => {
    if (letter === answer[index]) {
      result[index] = 'correct';
      remaining[index] = null;
    }
  });

  guess.split('').forEach((letter, index) => {
    if (result[index] === 'correct') return;

    const found = remaining.indexOf(letter);

    if (found !== -1) {
      result[index] = 'present';
      remaining[found] = null;
    }
  });

  return result;
}

function getKeyboardStatus(guesses, answer) {
  const priority = { absent: 1, present: 2, correct: 3 };
  const status = {};

  guesses.forEach(guess => {
    const colors = evaluateGuess(guess, answer);

    guess.split('').forEach((letter, index) => {
      const color = colors[index];

      if (!status[letter] || priority[color] > priority[status[letter]]) {
        status[letter] = color;
      }
    });
  });

  return status;
}

export default function TermoGame({ supabase, userId, onBack }) {
  const [mode, setMode] = useState(null);
  const [player, setPlayer] = useState('Mari');
  const [championship, setChampionship] = useState('Primeiro campeonato');
  const [answer, setAnswer] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState('');
  const [phase, setPhase] = useState('setup');

  const [firstGuesses, setFirstGuesses] = useState([]);
  const [secondGuesses, setSecondGuesses] = useState([]);
  const [firstWon, setFirstWon] = useState(false);
  const [secondWon, setSecondWon] = useState(false);

  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!supabase || !userId) return;

    supabase
      .from('termo_matches')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error) setHistory(data || []);
      });
  }, [supabase, userId]);

  const startGame = selectedMode => {
    if (!ANSWERS.length) {
      setMessage('Não foi possível carregar as palavras.');
      return;
    }

    const word = ANSWERS[Math.floor(Math.random() * ANSWERS.length)];

    setMode(selectedMode);
    setAnswer(word);
    setGuesses([]);
    setCurrent('');
    setFirstGuesses([]);
    setSecondGuesses([]);
    setFirstWon(false);
    setSecondWon(false);

    // No duelo, Mari começa.
    // No individual, mantém o perfil escolhido.
    if (selectedMode === 'duelo') {
      setPlayer('Mari');
    }

    setMessage('');
    setPhase('playing');
  };

  const won = guesses.includes(answer);
  const finished = won || guesses.length === 6;

  const saveMatch = async (mari, jotav, mariWin, jotavWin) => {
    if (!supabase || !userId) return;

    setSaving(true);

    const mariAttempts = mari.length || null;
    const jotavAttempts = jotav.length || null;

    let winner = 'Ninguém';

    if (mariWin && jotavWin) {
      winner = mariAttempts < jotavAttempts
        ? 'Mari'
        : jotavAttempts < mariAttempts
          ? 'JotaV'
          : 'Empate';
    } else if (mariWin) {
      winner = 'Mari';
    } else if (jotavWin) {
      winner = 'JotaV';
    }

    const { data, error } = await supabase
      .from('termo_matches')
      .insert({
        user_id: userId,
        mode,
        championship: championship.trim() || 'Primeiro campeonato',
        word: answer,
        mari_guesses: mari,
        jotav_guesses: jotav,
        mari_attempts: mariAttempts,
        jotav_attempts: jotavAttempts,
        winner
      })
      .select()
      .single();

    if (error) {
      setMessage('A partida terminou, mas não foi possível salvar o histórico.');
    } else {
      setHistory(old => [data, ...old]);
    }

    setSaving(false);
  };

  const finishTurn = nextGuesses => {
    const didWin = nextGuesses.includes(answer);

    if (mode === 'individual') {
      setMessage(
        didWin
          ? `Parabéns, ${player}! Você acertou em ${nextGuesses.length} tentativa(s)!`
          : `Fim de jogo! A palavra era ${answer.toUpperCase()}.`
      );

      setPhase('result');

      saveMatch(
        player === 'Mari' ? nextGuesses : [],
        player === 'JotaV' ? nextGuesses : [],
        player === 'Mari' && didWin,
        player === 'JotaV' && didWin
      );

      return;
    }

    if (player === 'Mari') {
      setFirstGuesses(nextGuesses);
      setFirstWon(didWin);
      setPhase('pass');
      setMessage('Agora passe o celular para JotaV.');
    } else {
      setSecondGuesses(nextGuesses);
      setSecondWon(didWin);
      setPhase('result');
      setMessage('A rodada terminou! Vamos conferir o resultado.');

      saveMatch(firstGuesses, nextGuesses, firstWon, didWin);
    }
  };

  const submitGuess = () => {
    const guess = normalize(current);

    if (guess.length !== 5) return;

    if (!VALID_WORDS.has(guess)) {
      setMessage('Essa palavra não está no nosso vocabulário.');
      return;
    }

    const next = [...guesses, guess];

    setGuesses(next);
    setCurrent('');
    setMessage('');

    if (guess === answer || next.length === 6) {
      finishTurn(next);
    }
  };

  const pressKey = key => {
    if (phase !== 'playing' || finished) return;

    setMessage('');

    if (key === 'ENTER') {
      submitGuess();
    } else if (key === 'BACK') {
      setCurrent(value => value.slice(0, -1));
    } else if (current.length < 5) {
      setCurrent(value => value + key.toLowerCase());
    }
  };

  useEffect(() => {
    const handleKey = event => {
      if (phase !== 'playing') return;

      if (event.key === 'Enter') {
        submitGuess();
      } else if (event.key === 'Backspace') {
        pressKey('BACK');
      } else if (/^[a-zA-Z]$/.test(event.key) && current.length < 5) {
        setCurrent(value => value + event.key.toLowerCase());
      }
    };

    window.addEventListener('keydown', handleKey);

    return () => window.removeEventListener('keydown', handleKey);
  }, [phase, current, guesses, answer]);

  const keyboardStatus = getKeyboardStatus(guesses, answer);

  const showBoard = (list, label) => (
    <div className="termo-panel">
      <h3>{label}</h3>

      <div className="termo-board">
        {Array.from({ length: 6 }).map((_, row) => {
          const word = list[row] || '';
          const colors = list[row] ? evaluateGuess(word, answer) : [];

          return Array.from({ length: 5 }).map((__, col) => (
            <div
              key={`${row}-${col}`}
              className={`termo-tile ${colors[col] || ''}`}
            >
              {(word[col] || '').toUpperCase()}
            </div>
          ));
        })}
      </div>
    </div>
  );

  if (phase === 'setup') {
    return (
      <div className="termo-page">
        <button className="secondary-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Voltar
        </button>

        <div className="termo-intro">
          <BookOpen size={25} />
          <h2>Nosso Termo</h2>
          <p>Uma palavra, seis tentativas e um pouquinho de sorte.</p>
        </div>

        <div className="termo-panel">
          <h3>Escolha como jogar</h3>

          <button className="primary-btn" onClick={() => startGame('individual')}>
            Jogar individualmente
          </button>

          <button className="primary-btn" onClick={() => startGame('duelo')}>
            Duelo Mari × JotaV
          </button>

          <p className="termo-message">
            No duelo, os dois recebem a mesma palavra e jogam no mesmo celular.
          </p>
        </div>

        <div className="termo-panel">
          <h3>Perfil do modo individual</h3>

          <div className="termo-score">
            <button
              className={player === 'Mari' ? 'primary-btn' : 'secondary-btn'}
              onClick={() => setPlayer('Mari')}
            >
              Mari
            </button>

            <button
              className={player === 'JotaV' ? 'primary-btn' : 'secondary-btn'}
              onClick={() => setPlayer('JotaV')}
            >
              JotaV
            </button>
          </div>

          <label>Nome do campeonato</label>

          <input
            value={championship}
            onChange={event => setChampionship(event.target.value)}
            placeholder="Primeiro campeonato"
          />
        </div>

        <div className="termo-panel">
          <h3>Partidas recentes</h3>

          {history.length === 0 ? (
            <p className="termo-message">
              As nossas primeiras partidas aparecerão aqui.
            </p>
          ) : (
            history.slice(0, 10).map(match => (
              <p key={match.id}>
                {new Date(match.created_at).toLocaleDateString('pt-BR')} ·
                {' '}{match.mode === 'duelo' ? 'Duelo' : 'Individual'} ·
                {' '}Resultado: {match.winner}
              </p>
            ))
          )}
        </div>
      </div>
    );
  }

  if (phase === 'pass') {
    return (
      <div className="termo-page">
        <div className="termo-panel termo-intro">
          <Trophy size={30} />

          <h2>Vez de JotaV!</h2>

          <p>
            Entregue o celular. As tentativas de Mari ficarão escondidas.
          </p>

          <button
            className="primary-btn"
            onClick={() => {
              setPlayer('JotaV');
              setGuesses([]);
              setCurrent('');
              setMessage('');
              setPhase('playing');
            }}
          >
            Começar minha rodada
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    let resultText = message;

    if (mode === 'duelo') {
      const winner = firstWon && secondWon
        ? (
          firstGuesses.length < secondGuesses.length
            ? 'Mari'
            : secondGuesses.length < firstGuesses.length
              ? 'JotaV'
              : 'Empate'
        )
        : firstWon
          ? 'Mari'
          : secondWon
            ? 'JotaV'
            : 'Ninguém';

      resultText = winner === 'Empate'
        ? 'Deu empate!'
        : winner === 'Ninguém'
          ? 'Dessa vez, ninguém encontrou a palavra!'
          : `${winner} venceu!`;
    }

    return (
      <div className="termo-page">
        <div className="termo-panel termo-intro">
          <Trophy size={30} />

          <h2>{resultText}</h2>

          <p>
            A palavra era <strong>{answer.toUpperCase()}</strong>.
          </p>
        </div>

        {mode === 'duelo' ? (
          <>
            {showBoard(firstGuesses, `Mari · ${firstGuesses.length}/6`)}
            {showBoard(secondGuesses, `JotaV · ${secondGuesses.length}/6`)}
          </>
        ) : (
          showBoard(guesses, `${player} · ${guesses.length}/6`)
        )}

        <button className="primary-btn" onClick={() => setPhase('setup')}>
          <RotateCcw size={16} /> Voltar ao menu
        </button>

        {saving && (
          <p className="termo-message">Salvando partida...</p>
        )}
      </div>
    );
  }

  return (
    <div className="termo-page">
      <div className="termo-intro">
        <h2>Termo</h2>

        <p>
          {mode === 'duelo' ? `Vez de ${player}` : `Jogando como ${player}`}
        </p>

        <p>Tentativa {guesses.length + 1} de 6</p>
      </div>

      <div className="termo-board">
        {Array.from({ length: 6 }).map((_, row) => {
          const word = guesses[row] || (row === guesses.length ? current : '');
          const colors = guesses[row] ? evaluateGuess(word, answer) : [];

          return Array.from({ length: 5 }).map((__, col) => (
            <div
              key={`${row}-${col}`}
              className={`termo-tile ${colors[col] || ''}`}
            >
              {(word[col] || '').toUpperCase()}
            </div>
          ));
        })}
      </div>

      {message && (
        <p className="termo-message">{message}</p>
      )}

      <div className="termo-keyboard">
        {KEY_ROWS.map((row, index) => (
          <div className="termo-keyboard-row" key={index}>
            {row.split('').map(letter => (
              <button
                className={`termo-key ${keyboardStatus[letter.toLowerCase()] || ''}`}
                key={letter}
                onClick={() => pressKey(letter)}
              >
                {letter}
              </button>
            ))}
          </div>
        ))}

        <div className="termo-keyboard-row">
          <button
            className="termo-key action"
            onClick={() => pressKey('ENTER')}
          >
            ENVIAR
          </button>

          <button
            className="termo-key action"
            onClick={() => pressKey('BACK')}
          >
            ⌫
          </button>
        </div>
      </div>
    </div>
  );
}
