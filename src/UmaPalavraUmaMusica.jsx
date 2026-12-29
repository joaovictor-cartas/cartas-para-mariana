
import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Music2,
  RotateCcw,
  Trophy,
  History,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Disc3,
} from 'lucide-react';

const WORDS = {
  Fácil: [
    'AMOR', 'VIDA', 'CASA', 'FLOR', 'NOITE', 'SOL', 'MAR', 'LUZ',
    'BEIJO', 'SONHO', 'TEMPO', 'FELIZ', 'DANÇA', 'MUNDO', 'CORAÇÃO',
    'AMIGO', 'CHUVA', 'LUA', 'PAZ', 'SAUDADE',
  ],
  Médio: [
    'DESTINO', 'CAMINHO', 'ESTRELA', 'SEGREDO', 'PROMESSA',
    'ESPERANÇA', 'SILÊNCIO', 'INFINITO', 'LEMBRANÇA', 'ABRAÇO',
    'LIBERDADE', 'VERDADE', 'DISTÂNCIA', 'ENCANTO', 'SINCERO',
    'JANELA', 'MISTÉRIO', 'AUSÊNCIA', 'ENCONTRO', 'REFÚGIO',
  ],
  Difícil: [
    'LABIRINTO', 'ETERNIDADE', 'CONTRADIÇÃO', 'MADRUGADA',
    'INTENSIDADE', 'RESSENTIMENTO', 'METAMORFOSE', 'DESPEDIDA',
    'TRANQUILIDADE', 'COMPLICIDADE', 'MELANCOLIA', 'VULNERÁVEL',
    'INCOMPREENSÍVEL', 'RECIPROCIDADE', 'PERSISTÊNCIA',
    'INCONSEQUÊNCIA', 'SOBREVIVÊNCIA', 'SENTIMENTO',
  ],
};

const PLAYERS = ['Mari', 'JotaV'];

function drawWord() {
  const levels = Object.keys(WORDS);
  const difficulty = levels[Math.floor(Math.random() * levels.length)];
  const list = WORDS[difficulty];
  const word = list[Math.floor(Math.random() * list.length)];
  return { word, difficulty };
}

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function UmaPalavraUmaMusica({ supabase, userId, onBack }) {
  const [screen, setScreen] = useState('home');
  const [championship, setChampionship] = useState('Primeiro campeonato');
  const [round, setRound] = useState(null);
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [mariSong, setMariSong] = useState(null);
  const [jotavSong, setJotavSong] = useState(null);
  const [mariValid, setMariValid] = useState(null);
  const [jotavValid, setJotavValid] = useState(null);
  const [mariVote, setMariVote] = useState(null);
  const [jotavVote, setJotavVote] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHistory();
  }, [userId]);

  async function loadHistory() {
    if (!supabase || !userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error: fetchError } = await supabase
      .from('music_word_matches')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError('Não foi possível carregar o histórico.');
    } else {
      setHistory(data || []);
    }
    setLoading(false);
  }

  function startRound() {
    const selected = drawWord();
    setRound(selected);
    setSongTitle('');
    setArtist('');
    setMariSong(null);
    setJotavSong(null);
    setMariValid(null);
    setJotavValid(null);
    setMariVote(null);
    setJotavVote(null);
    setError('');
    setScreen('mari-song');
  }

  function submitMariSong() {
    if (!songTitle.trim() || !artist.trim()) return;
    setMariSong({
      title: songTitle.trim(),
      artist: artist.trim(),
    });
    setSongTitle('');
    setArtist('');
    setScreen('pass-jotav');
  }

  function submitJotavSong() {
    if (!songTitle.trim() || !artist.trim()) return;
    setJotavSong({
      title: songTitle.trim(),
      artist: artist.trim(),
    });
    setSongTitle('');
    setArtist('');
    setScreen('validation');
  }

  function finishValidation() {
    if (mariValid === null || jotavValid === null) return;

    if (mariValid && !jotavValid) {
      saveMatch('Mari');
    } else if (!mariValid && jotavValid) {
      saveMatch('JotaV');
    } else if (!mariValid && !jotavValid) {
      saveMatch('Ninguém');
    } else {
      setScreen('mari-vote');
    }
  }

  function submitMariVote() {
    if (!mariVote) return;
    setScreen('pass-vote-jota');
  }

  function submitJotavVote() {
    if (!jotavVote) return;
    const winner = mariVote === jotavVote ? mariVote : 'Empate';
    saveMatch(winner);
  }

  async function saveMatch(winner) {
    if (!supabase || !userId || !round || !mariSong || !jotavSong) {
      setError('Não foi possível salvar esta partida. Verifique a conexão.');
      return;
    }

    setSaving(true);
    setError('');

    const record = {
      user_id: userId,
      championship: championship.trim() || 'Primeiro campeonato',
      word: round.word,
      mari_song: mariSong.title,
      mari_artist: mariSong.artist,
      jotav_song: jotavSong.title,
      jotav_artist: jotavSong.artist,
      mari_valid: mariValid,
      jotav_valid: jotavValid,
      mari_vote: mariVote,
      jotav_vote: jotavVote,
      winner,
    };

    const { error: insertError } = await supabase
      .from('music_word_matches')
      .insert(record);

    if (insertError) {
      setError('A partida terminou, mas não foi possível salvar. Tente novamente.');
      setSaving(false);
      return;
    }

    await loadHistory();
    setScreen('result');
    setSaving(false);
  }

  const mariWins = history.filter(item => item.winner === 'Mari').length;
  const jotavWins = history.filter(item => item.winner === 'JotaV').length;
  const draws = history.filter(item => item.winner === 'Empate').length;
  const nobody = history.filter(item => item.winner === 'Ninguém').length;

  function resetToHome() {
    setRound(null);
    setMariSong(null);
    setJotavSong(null);
    setMariValid(null);
    setJotavValid(null);
    setMariVote(null);
    setJotavVote(null);
    setError('');
    setScreen('home');
  }

  function SongCard({ player, song, valid }) {
    return (
      <div className="termo-player-card">
        <div className="music-game-song-heading">
          <Music2 size={20} />
          <strong>{player}</strong>
        </div>
        <h3>{song?.title}</h3>
        <p>{song?.artist}</p>
        {valid !== null && (
          <div className={`music-game-validity ${valid ? 'is-valid' : 'is-invalid'}`}>
            {valid ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
            {valid ? 'Palavra encontrada' : 'Palavra não encontrada'}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="termo-page music-word-game">
      <div className="termo-intro">
        <button className="secondary-btn music-game-back" onClick={onBack}>
          <ArrowLeft size={17} /> Voltar
        </button>

        <div className="music-game-title-icon">
          <Music2 size={27} />
        </div>
        <h1>Uma palavra, uma música</h1>
        <p>
          Uma palavra sorteada, duas músicas e uma disputa para descobrir
          quem fez a melhor escolha.
        </p>
      </div>

      {error && <div className="termo-message">{error}</div>}

      {screen === 'home' && (
        <>
          <section className="termo-panel">
            <h2>Nosso placar</h2>
            <div className="music-game-score-grid">
              <div className="music-game-score">
                <span>Mari</span>
                <strong>{mariWins}</strong>
                <small>vitórias</small>
              </div>
              <div className="music-game-score">
                <span>Empates</span>
                <strong>{draws}</strong>
                <small>partidas</small>
              </div>
              <div className="music-game-score">
                <span>JotaV</span>
                <strong>{jotavWins}</strong>
                <small>vitórias</small>
              </div>
            </div>
            <p className="music-game-small-note">
              {history.length} partidas registradas · {nobody} sem vencedor
            </p>
          </section>

          <section className="termo-panel">
            <h2>Preparados?</h2>
            <p>
              O jogo sorteia uma palavra. Cada um escolhe uma música que
              contenha essa palavra na letra, sem que o outro veja sua escolha.
            </p>

            <label className="music-game-label" htmlFor="music-championship">
              Nome do campeonato
            </label>
            <input
              id="music-championship"
              value={championship}
              onChange={event => setChampionship(event.target.value)}
              placeholder="Ex.: Primeiro campeonato"
              maxLength={60}
            />

            <button className="primary-btn music-game-main-button" onClick={startRound}>
              <Disc3 size={19} /> Começar partida
            </button>
          </section>

          <section className="termo-panel">
            <h2><History size={19} /> Histórico de partidas</h2>
            {loading ? (
              <p>Carregando histórico...</p>
            ) : history.length === 0 ? (
              <p className="music-game-small-note">
                Ainda não há partidas registradas. Que comece a disputa!
              </p>
            ) : (
              <div className="music-game-history">
                {history.map(item => (
                  <div className="music-game-history-item" key={item.id}>
                    <div>
                      <strong>{item.word}</strong>
                      <small>{formatDate(item.created_at)}</small>
                      <p>
                        Mari: {item.mari_song} — {item.mari_artist}
                      </p>
                      <p>
                        JotaV: {item.jotav_song} — {item.jotav_artist}
                      </p>
                    </div>
                    <span className="music-game-winner">{item.winner}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {screen === 'mari-song' && (
        <section className="termo-panel music-game-stage">
          <span className="music-game-step">ETAPA 1 DE 5</span>
          <h2>É a vez da Mari!</h2>
          <p className="music-game-instruction">
            Escolha uma música que tenha esta palavra na letra:
          </p>
          <div className="music-game-word">{round?.word}</div>
          <span className="music-game-difficulty">
            Dificuldade: {round?.difficulty}
          </span>

          <label className="music-game-label">Nome da música</label>
          <input
            value={songTitle}
            onChange={event => setSongTitle(event.target.value)}
            placeholder="Digite o nome da música"
          />
          <label className="music-game-label">Artista</label>
          <input
            value={artist}
            onChange={event => setArtist(event.target.value)}
            placeholder="Quem canta?"
          />
          <button
            className="primary-btn music-game-main-button"
            onClick={submitMariSong}
            disabled={!songTitle.trim() || !artist.trim()}
          >
            Confirmar minha música
          </button>
          <p className="music-game-small-note">
            JotaV não poderá ver sua escolha antes de fazer a dele.
          </p>
        </section>
      )}

      {screen === 'pass-jotav' && (
        <section className="termo-panel music-game-stage">
          <EyeOff size={32} />
          <h2>Agora é com JotaV!</h2>
          <p>
            Passe o celular para JotaV. A escolha da Mari está protegida:
            não mostre a tela anterior.
          </p>
          <div className="music-game-word">{round?.word}</div>
          <button
            className="primary-btn music-game-main-button"
            onClick={() => setScreen('jotav-song')}
          >
            Estou com o celular
          </button>
        </section>
      )}

      {screen === 'jotav-song' && (
        <section className="termo-panel music-game-stage">
          <span className="music-game-step">ETAPA 2 DE 5</span>
          <h2>Sua vez, JotaV!</h2>
          <p className="music-game-instruction">
            Escolha uma música que tenha esta palavra na letra:
          </p>
          <div className="music-game-word">{round?.word}</div>
          <span className="music-game-difficulty">
            Dificuldade: {round?.difficulty}
          </span>

          <label className="music-game-label">Nome da música</label>
          <input
            value={songTitle}
            onChange={event => setSongTitle(event.target.value)}
            placeholder="Digite o nome da música"
          />
          <label className="music-game-label">Artista</label>
          <input
            value={artist}
            onChange={event => setArtist(event.target.value)}
            placeholder="Quem canta?"
          />
          <button
            className="primary-btn music-game-main-button"
            onClick={submitJotavSong}
            disabled={!songTitle.trim() || !artist.trim()}
          >
            Confirmar minha música
          </button>
        </section>
      )}

      {screen === 'validation' && (
        <section className="termo-panel music-game-stage">
          <span className="music-game-step">ETAPA 3 DE 5</span>
          <h2>Hora da conferência!</h2>
          <p>
            Agora as duas escolhas estão reveladas. Confiram as letras e
            decidam se a palavra sorteada aparece em cada música.
          </p>
          <div className="music-game-word">{round?.word}</div>

          <SongCard player="Mari" song={mariSong} valid={null} />
          <label className="music-game-label">
            A palavra aparece na letra da música da Mari?
          </label>
          <div className="music-game-choice-row">
            <button
              className={`secondary-btn ${mariValid === true ? 'selected' : ''}`}
              onClick={() => setMariValid(true)}
            >
              <CheckCircle2 size={17} /> Sim
            </button>
            <button
              className={`secondary-btn ${mariValid === false ? 'selected' : ''}`}
              onClick={() => setMariValid(false)}
            >
              <XCircle size={17} /> Não
            </button>
          </div>

          <SongCard player="JotaV" song={jotavSong} valid={null} />
          <label className="music-game-label">
            A palavra aparece na letra da música de JotaV?
          </label>
          <div className="music-game-choice-row">
            <button
              className={`secondary-btn ${jotavValid === true ? 'selected' : ''}`}
              onClick={() => setJotavValid(true)}
            >
              <CheckCircle2 size={17} /> Sim
            </button>
            <button
              className={`secondary-btn ${jotavValid === false ? 'selected' : ''}`}
              onClick={() => setJotavValid(false)}
            >
              <XCircle size={17} /> Não
            </button>
          </div>

          <button
            className="primary-btn music-game-main-button"
            onClick={finishValidation}
            disabled={mariValid === null || jotavValid === null || saving}
          >
            Confirmar validação
          </button>
        </section>
      )}

      {screen === 'mari-vote' && (
        <section className="termo-panel music-game-stage">
          <span className="music-game-step">ETAPA 4 DE 5</span>
          <h2>Mari, escolha sua favorita!</h2>
          <p>
            As duas músicas foram consideradas válidas. Vote secretamente
            naquela que você acha melhor. Você pode votar na sua própria música.
          </p>
          <div className="music-game-choice-list">
            <button
              className={`secondary-btn ${mariVote === 'Mari' ? 'selected' : ''}`}
              onClick={() => setMariVote('Mari')}
            >
              <Music2 size={18} /> Música da Mari
            </button>
            <button
              className={`secondary-btn ${mariVote === 'JotaV' ? 'selected' : ''}`}
              onClick={() => setMariVote('JotaV')}
            >
              <Music2 size={18} /> Música de JotaV
            </button>
          </div>
          <button
            className="primary-btn music-game-main-button"
            onClick={submitMariVote}
            disabled={!mariVote}
          >
            Confirmar voto secreto
          </button>
        </section>
      )}

      {screen === 'pass-vote-jota' && (
        <section className="termo-panel music-game-stage">
          <EyeOff size={32} />
          <h2>Voto registrado!</h2>
          <p>
            Passe o celular para JotaV. O voto da Mari ficará escondido até
            os dois terminarem.
          </p>
          <button
            className="primary-btn music-game-main-button"
            onClick={() => setScreen('jotav-vote')}
          >
            Continuar
          </button>
        </section>
      )}

      {screen === 'jotav-vote' && (
        <section className="termo-panel music-game-stage">
          <span className="music-game-step">ETAPA 5 DE 5</span>
          <h2>JotaV, escolha sua favorita!</h2>
          <p>
            Vote secretamente na música que você considera melhor.
            Você também pode votar na sua própria música.
          </p>
          <div className="music-game-choice-list">
            <button
              className={`secondary-btn ${jotavVote === 'Mari' ? 'selected' : ''}`}
              onClick={() => setJotavVote('Mari')}
            >
              <Music2 size={18} /> Música da Mari
            </button>
            <button
              className={`secondary-btn ${jotavVote === 'JotaV' ? 'selected' : ''}`}
              onClick={() => setJotavVote('JotaV')}
            >
              <Music2 size={18} /> Música de JotaV
            </button>
          </div>
          <button
            className="primary-btn music-game-main-button"
            onClick={submitJotavVote}
            disabled={!jotavVote || saving}
          >
            Revelar resultado
          </button>
        </section>
      )}

      {screen === 'result' && (
        <section className="termo-panel music-game-stage">
          <Trophy size={35} />
          <span className="music-game-step">RESULTADO DA PARTIDA</span>
          <h2>
            {mariValid && jotavValid && mariVote === jotavVote
              ? `${mariVote} venceu!`
              : mariValid && !jotavValid
                ? 'Mari venceu!'
                : !mariValid && jotavValid
                  ? 'JotaV venceu!'
                  : !mariValid && !jotavValid
                    ? 'Ninguém venceu desta vez!'
                    : 'A partida terminou empatada!'}
          </h2>
          <div className="music-game-word">{round?.word}</div>

          <SongCard player="Mari" song={mariSong} valid={mariValid} />
          <SongCard player="JotaV" song={jotavSong} valid={jotavValid} />

          {mariValid && jotavValid && (
            <div className="music-game-votes-result">
              <p>Voto da Mari: <strong>{mariVote}</strong></p>
              <p>Voto de JotaV: <strong>{jotavVote}</strong></p>
            </div>
          )}

          <p className="music-game-small-note">
            Partida salva no histórico.
          </p>
          <button
            className="primary-btn music-game-main-button"
            onClick={startRound}
          >
            <RotateCcw size={18} /> Jogar novamente
          </button>
          <button
            className="secondary-btn music-game-main-button"
            onClick={resetToHome}
          >
            Voltar ao início
          </button>
        </section>
      )}
    </div>
  );
}
