import { useEffect, useState } from 'react';
import { RefreshCw, Volume2 } from 'lucide-react';
import { ALPHABET_DATA, getLetterWord, getLetterEmoji } from '../../data/alphabetData';
import type { Language, LetterInfo } from '../../types/game';
import ToyBoard from '../ToyBoard';
import { sounds } from '../../utils/soundEffects';
import { fireConfettiBurst } from '../ConfettiCanvas';

interface Props {
  onEarnStar: () => void;
  onUnlockSticker: (letter: string) => void;
  language: Language;
}

function deal(count: number) {
  const available = [...ALPHABET_DATA];
  const options = Array.from(
    { length: count },
    () => available.splice(Math.floor(Math.random() * available.length), 1)[0],
  );
  return { target: options[Math.floor(Math.random() * count)], options };
}

export default function LetterFriendsGame({ onEarnStar, onUnlockSticker, language }: Props) {
  const [round, setRound] = useState(() => deal(3));
  const { target, options } = round;
  const [picked, setPicked] = useState<LetterInfo | null>(null);
  const won = picked === target;
  const nl = language === 'nl';
  const word = getLetterWord(target, language);
  const prompt = nl
    ? `Zoek de letter ${target.letter} van ${word}!`
    : `Find the letter ${target.letter} for ${word}!`;

  function start(count: number) {
    setPicked(null);
    setRound(deal(count));
  }

  useEffect(() => {
    const timer = setTimeout(() => sounds.speak(prompt, language), 320);
    return () => {
      clearTimeout(timer);
      sounds.stopSpeaking();
    };
  }, [round, prompt, language]);

  useEffect(() => {
    if (!picked) return;
    const timer = setTimeout(() => (won ? start(options.length) : setPicked(null)), won ? 1900 : 800);
    return () => clearTimeout(timer);
  }, [picked, won, options]);

  function choose(item: LetterInfo) {
    if (won) return;
    setPicked(item);
    if (item === target) {
      sounds.playTada();
      fireConfettiBurst('stars');
      onEarnStar();
      onUnlockSticker(item.letter);
    } else {
      sounds.playBoing();
    }
    sounds.speak(getLetterWord(item, language), language);
  }

  return (
    <section className="toy-game friends">
      <div className="levels">
        {[2, 3, 4].map((n) => (
          <button
            key={n}
            aria-pressed={options.length === n}
            onClick={() => {
              sounds.playPop();
              start(n);
            }}
          >
            {(nl ? ['Start', 'Meer', 'Pittig'] : ['Easy', 'More', 'Tricky'])[n - 2]} ({n})
          </button>
        ))}
        <button onClick={() => start(options.length)} aria-label={nl ? 'Andere letter' : 'New letter'}>
          <RefreshCw size={20} />
        </button>
      </div>
      <button className="toy-prompt" onClick={() => sounds.speak(prompt, language)}>
        <Volume2 /> {prompt} {getLetterEmoji(target, language)}
      </button>
      <ToyBoard className={'toy-grid count-' + options.length}>
        {options.map((item) => (
          <button
            key={item.letter}
            className="toy-tile"
            data-toy={`letter:${item.letter}:${item.color}`}
            aria-label={`Letter ${item.letter} for ${getLetterWord(item, language)}`}
            data-active={won && picked === item}
            disabled={won}
            onClick={() => choose(item)}
          >
            <span className="flat-toy">{item.letter}</span>
          </button>
        ))}
      </ToyBoard>
      <p className="toy-feedback" role="status">
        {won
          ? word + '! ' + getLetterEmoji(target, language)
          : picked
            ? nl
              ? 'Probeer nog eens!'
              : 'Try again!'
            : nl
              ? `Tik op het kaartje van letter ${target.letter}!`
              : `Tap the card that matches ${target.letter}!`}
      </p>
    </section>
  );
}
