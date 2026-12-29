import { useCallback, useEffect, useState } from 'react';
import { Check, PawPrint, RefreshCw, Volume2 } from 'lucide-react';
import type { Language } from '../../types/game';
import { sounds } from '../../utils/soundEffects';
import ToyBoard from '../ToyBoard';
import { fireConfettiBurst } from '../ConfettiCanvas';
import './toygames.css';

type Mode = 'animal-pairs' | 'shape-match' | 'duck-pond';
interface Props {
  mode: Mode;
  language: Language;
  onEarnStar: () => void;
}

const animals = [
  { id: 'lion', nl: 'Leeuw', en: 'Lion', art: '🦁' },
  { id: 'monkey', nl: 'Aap', en: 'Monkey', art: '🐵' },
  { id: 'panda', nl: 'Panda', en: 'Panda', art: '🐼' },
  { id: 'bunny', nl: 'Konijn', en: 'Bunny', art: '🐰' },
  { id: 'bear', nl: 'Beer', en: 'Bear', art: '🐻' },
  { id: 'frog', nl: 'Kikker', en: 'Frog', art: '🐸' },
];
const shapes = [
  { id: 'circle', nl: 'cirkel', en: 'circle', art: '●' },
  { id: 'square', nl: 'vierkant', en: 'square', art: '■' },
  { id: 'star', nl: 'ster', en: 'star', art: '★' },
  { id: 'heart', nl: 'hart', en: 'heart', art: '♥' },
  { id: 'triangle', nl: 'driehoek', en: 'triangle', art: '▲' },
  { id: 'hexagon', nl: 'zeshoek', en: 'hexagon', art: '⬢' },
];

function shuffled<T>(source: T[]) {
  const result = [...source];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function round(mode: Mode, level: number) {
  if (mode === 'animal-pairs') {
    const deck = shuffled(animals).slice(0, level);
    return shuffled([...deck, ...deck]);
  }
  if (mode === 'shape-match') return shuffled(shapes).slice(0, level);
  return Array.from({ length: level + 1 }, () => ({ id: 'duck', nl: 'Eendje', en: 'Duck', art: '🐥' }));
}

function deal(mode: Mode, level: number) {
  const cards = round(mode, level);
  return { cards, level, target: Math.floor(Math.random() * cards.length) };
}

export default function ToyGames({ mode, language, onEarnStar }: Props) {
  const [{ cards, level, target }, setRound] = useState(() => deal(mode, 2));
  const [found, setFound] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const nl = language === 'nl';
  const pairs = mode === 'animal-pairs';
  const ducks = mode === 'duck-pond';
  const prompt = pairs
    ? nl
      ? 'Zoek twee dezelfde dieren!'
      : 'Find two matching animals!'
    : ducks
      ? nl
        ? 'Tik op elk eendje en tel mee!'
        : 'Tap each duck and count!'
      : (nl ? 'Zoek deze vorm' : 'Find this shape') + ' • ' + cards[target][language];
  const retry = open.length === (pairs ? 2 : 1);

  const reset = useCallback(
    (difficulty: number) => {
      setOpen([]);
      setFound([]);
      setWon(false);
      setRound(deal(mode, difficulty));
    },
    [mode],
  );

  useEffect(() => {
    const timer = setTimeout(() => sounds.speak(prompt, language), 250);
    return () => {
      clearTimeout(timer);
      sounds.stopSpeaking();
    };
  }, [prompt, language, cards]);

  useEffect(() => {
    if (!retry && !won) return;
    const timer = setTimeout(() => (won ? reset(level) : setOpen([])), won ? 2100 : pairs ? 1500 : 800);
    return () => clearTimeout(timer);
  }, [retry, won, reset, level, pairs]);

  function pick(i: number) {
    if (won || retry || found.includes(i) || open.includes(i)) return;
    if (pairs) {
      sounds.playPop();
      sounds.speak(cards[i][language], language);
      if (open.length === 0 || cards[open[0]].id !== cards[i].id) {
        setOpen([...open, i]);
        return;
      }
    } else if (ducks) {
      sounds.playSplash();
      sounds.speak(String(found.length + 1), language);
    } else if (i !== target) {
      setOpen([i]);
      sounds.playBoing();
      sounds.speak(cards[i][language], language);
      return;
    }
    const matches = [...found, ...open, i];
    setFound(matches);
    setOpen([]);
    if (mode === 'shape-match' || matches.length === cards.length) {
      setWon(true);
      sounds.playSparkle();
      fireConfettiBurst('stars');
      onEarnStar();
    } else if (pairs) sounds.playChime();
  }

  return (
    <section className={'toy-game ' + mode}>
      <div className="levels">
        {[2, 3, 4].map((n) => (
          <button
            key={n}
            aria-pressed={level === n}
            onClick={() => {
              reset(n);
              sounds.playPop();
            }}
          >
            {(nl ? ['Start', 'Meer', 'Pittig'] : ['Easy', 'More', 'Tricky'])[n - 2]}
          </button>
        ))}
        <button onClick={() => reset(level)} aria-label={nl ? 'Opnieuw' : 'Restart'}>
          <RefreshCw size={20} />
        </button>
      </div>
      <button className="toy-prompt" onClick={() => sounds.speak(prompt, language)}>
        <Volume2 /> {prompt}
      </button>
      {mode === 'shape-match' && (
        <div className="shape-cue" aria-hidden="true">
          {cards[target].art}
        </div>
      )}
      <ToyBoard className={'toy-grid count-' + cards.length}>
        {cards.map((card, i) => {
          const done = found.includes(i);
          const shown = !pairs || open.includes(i) || done;
          const name = shown ? card[language] : nl ? 'Kaart' : 'Card';
          return (
            <button
              key={i}
              className="toy-tile"
              disabled={won || done || retry || open.includes(i)}
              data-active={done}
              data-toy={shown ? card.id : undefined}
              aria-label={name + (pairs || ducks ? ' ' + (i + 1) : '')}
              onClick={() => pick(i)}
            >
              {shown ? <span className="flat-toy">{card.art}</span> : <PawPrint className="paw" />}
              {done && <b className="token">{ducks ? found.indexOf(i) + 1 : <Check strokeWidth={4} />}</b>}
            </button>
          );
        })}
      </ToyBoard>
      <div className="toy-feedback" role="status">
        {won
          ? nl
            ? 'Goed gedaan!'
            : 'Well done!'
          : retry
            ? nl
              ? 'Probeer nog eens!'
              : 'Try again!'
            : pairs
              ? found.length / 2 + ' / ' + level
              : ducks
                ? found.length + ' / ' + cards.length
                : ''}
      </div>
    </section>
  );
}
