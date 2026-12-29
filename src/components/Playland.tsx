import { useRef } from 'react';
import { BookHeart, ChevronLeft, ChevronRight, LayoutGrid, Play, Star, X } from 'lucide-react';
import type { GameMode, Language } from '../types/game';
import { sounds } from '../utils/soundEffects';

// Order matches the six illustrations in each game sheet.
export const games: { id: GameMode; nl: string; en: string }[] = [
  { id: 'letter-friends', nl: 'Letter Vriendjes', en: 'Letter Friends' },
  { id: 'animal-pairs', nl: 'Dierenmemo', en: 'Animal Pairs' },
  { id: 'shape-match', nl: 'Vormenpret', en: 'Shape Match' },
  { id: 'duck-pond', nl: 'Eendjes tellen', en: 'Count Ducks' },
  { id: 'balloon-pop', nl: 'Ballonnen', en: 'Balloon Pop' },
  { id: 'monster-snack', nl: 'Monstersnack', en: 'Monster Snack' },
  { id: 'alphabet-puzzle', nl: 'Letterpuzzels', en: 'Letter Puzzles' },
  { id: 'letter-trace', nl: 'Letters tekenen', en: 'Trace Letters' },
  { id: 'color-grading', nl: 'Kleurenpret', en: 'Color Play' },
  { id: 'phonics-match', nl: 'Klankenspel', en: 'Sound Match' },
  { id: 'toddler-counting', nl: 'Leren tellen', en: 'Counting Fun' },
  { id: 'music-piano', nl: 'Regenboogpiano', en: 'Rainbow Piano' },
  { id: 'autumn-leaves', nl: 'Bladenvanger', en: 'Catch Leaves' },
  { id: 'puddle-splash', nl: 'Plassensprong', en: 'Puddle Jump' },
  { id: 'dutch-world', nl: 'Woordwereld', en: 'Dutch World' },
  { id: 'lore-speller', nl: 'Woordjes spellen', en: 'Spell Words' },
  { id: 'lore-characters', nl: 'Alphabet Lore', en: 'Alphabet Lore' },
  { id: 'halloween-pop', nl: 'Spookjespret', en: 'Spooky Pop' },
];

export function gameTitle(mode: GameMode, language: Language) {
  return mode === 'sticker-book'
    ? language === 'nl'
      ? 'Stickerboek'
      : 'Sticker Book'
    : games.find((g) => g.id === mode)?.[language];
}

interface Props {
  language: Language;
  onPlay: (id: GameMode) => void;
  page: number;
  onPage: (page: number) => void;
}

export default function Playland({ language, onPlay, page, onPage }: Props) {
  const nl = language === 'nl';
  const pages = games.length / 3;
  const library = useRef<HTMLDialogElement>(null);
  const start = useRef(0);

  function turn(delta: number) {
    sounds.playPop();
    onPage((page + delta + pages) % pages);
  }

  function card(index: number) {
    const game = games[index];
    const x = (index % 3) * 50;
    const y = Math.floor((index % 6) / 3) * 100;
    return (
      <button key={game.id} className={'game-card tint-' + (index % 3)} onClick={() => onPlay(game.id)}>
        <span
          className="game-art"
          style={{
            backgroundImage: `url(./play/games-${Math.floor(index / 6)}.webp)`,
            backgroundPosition: `${x}% ${y}%`,
          }}
        />
        <span className="game-label">
          <h3>{game[language]}</h3>
          <span className="start-disc">
            <Play fill="currentColor" strokeWidth={3} />
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className="playland">
      <div className="welcome">
        <h1 className="brand" aria-label="ABC Kids">
          <Star className="twinkle left-star" />
          {'ABCKids'.split('').map((c) => (
            <span key={c} data-letter={c}>
              {c}
            </span>
          ))}
          <Star className="twinkle right-star" />
        </h1>
        <h2>{nl ? 'Kies een spelletje!' : 'Pick a game!'}</h2>
      </div>
      <section
        className="shelf"
        aria-label={nl ? 'Spelletjes' : 'Games'}
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 54) turn(Math.sign(dx));
        }}
      >
        <button
          className="round-control arrow"
          onClick={() => turn(-1)}
          aria-label={nl ? 'Vorige' : 'Previous'}
        >
          <ChevronLeft />
        </button>
        <div className="deck" key={page} aria-live="polite">
          {[0, 1, 2].map((n) => card(page * 3 + n))}
        </div>
        <button className="round-control arrow" onClick={() => turn(1)} aria-label={nl ? 'Volgende' : 'Next'}>
          <ChevronRight />
        </button>
      </section>
      <div className="page-dots">
        {Array.from({ length: pages }, (_, i) => (
          <button
            key={i}
            aria-current={page === i ? 'page' : undefined}
            aria-label={(nl ? 'Pagina ' : 'Page ') + (i + 1)}
            onClick={() => turn(i - page)}
          >
            <span />
          </button>
        ))}
      </div>
      <nav className="shortcuts">
        <button
          className="pill"
          onClick={() => {
            sounds.playPop();
            library.current?.showModal();
          }}
        >
          <LayoutGrid fill="#9264ff" color="#7743eb" />
          {nl ? 'Alle spellen' : 'All Games'}
        </button>
        <button className="pill" onClick={() => onPlay('lore-characters')}>
          <b aria-hidden="true" className="little-a">
            A
          </b>
          <span>Alphabet Lore</span>
        </button>
        <button className="pill" onClick={() => onPlay('sticker-book')}>
          <BookHeart fill="#18b4fa" color="#0684df" />
          {gameTitle('sticker-book', language)}
        </button>
      </nav>
      <dialog ref={library} className="library panel" aria-labelledby="library-title">
        <div className="panel-title">
          <h2 id="library-title">{nl ? 'Alle spellen' : 'All Games'}</h2>
          <button
            className="round-control"
            aria-label={nl ? 'Sluiten' : 'Close'}
            onClick={() => library.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="catalog">{games.map((_, i) => card(i))}</div>
      </dialog>
    </div>
  );
}
