import { useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Search, Sun, Volume2, X } from 'lucide-react';
import type { Language, LetterInfo } from '../../types/game';
import { ALPHABET_DATA, getLetterEmoji, getLetterWord } from '../../data/alphabetData';
import AlphabetLoreAvatar, { LORE_CHARACTERS } from '../AlphabetLoreAvatar';
import { sounds } from '../../utils/soundEffects';
import { fireConfettiBurst } from '../ConfettiCanvas';
import ToyBoard from '../ToyBoard';

interface Props {
  onEarnStar: () => void;
  onUnlockSticker: (letter: string) => void;
  language: Language;
}

const traits = [
  'Dappere leider',
  'Vlindervriend',
  'Grote happer',
  'Vrolijke groene vriend',
  'Brede grijns',
  'Spannende schurk',
  'Brommende reus',
  'Lief spookje',
  'Klein torentje',
  'Speelse haak',
  'Fladderende mot',
  'Trotse blauwe vriend',
  'Sterke held',
  'Blije oranje vriend',
  'Grote ronde mond',
  'Mooi in roze',
  'Slome slak',
  'Rode lachebek',
  'Kronkelende slang',
  'Hamerhaai',
  'Knuffelbeker',
  'Blauwe punt',
  'Dubbele pret',
  'Ninjameester',
  'Verbaasde vriend',
  'Verre planeet',
];

type Challenge = { lower: boolean; target: LetterInfo };

export default function LoreCharactersGame({ onEarnStar, onUnlockSticker, language }: Props) {
  const nl = language === 'nl';
  const [selected, setSelected] = useState(ALPHABET_DATA[0]);
  const [night, setNight] = useState(false);
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [feedback, setFeedback] = useState<'again' | 'won' | null>(null);
  const index = ALPHABET_DATA.indexOf(selected);
  const lore = LORE_CHARACTERS[selected.letter];
  const word = getLetterWord(selected, language);
  const clue = challenge?.lower ? challenge.target.lower : challenge?.target.letter;

  function speakCharacter(item: LetterInfo) {
    const character = LORE_CHARACTERS[item.letter];
    if (night || item.letter === 'F') sounds.playGhost();
    else sounds.playBoing();
    sounds.speak(item.letter + '! ' + (nl ? character.soundQuoteNl : character.soundQuote), language);
  }

  function start(lower: boolean) {
    const target = ALPHABET_DATA[Math.floor(Math.random() * ALPHABET_DATA.length)];
    setChallenge({ target, lower });
    setFeedback(null);
    sounds.speak((nl ? 'Zoek de letter ' : 'Find the letter ') + target.letter, language);
  }

  function choose(item: LetterInfo) {
    if (!challenge) {
      setSelected(item);
      setFeedback(null);
      speakCharacter(item);
    } else if (item !== challenge.target) {
      setFeedback('again');
      sounds.playBoing();
      sounds.speak(item.letter, language);
    } else {
      setSelected(item);
      setChallenge(null);
      setFeedback('won');
      sounds.playTada();
      sounds.speak((nl ? 'Gevonden! ' : 'Found it! ') + item.letter, language);
      fireConfettiBurst(night ? 'halloween' : 'stars');
      onUnlockSticker(item.letter);
      onEarnStar();
    }
  }

  return (
    <section className={'lore' + (night ? ' night' : '')}>
      <div className="lore-actions">
        <button
          className="pill"
          aria-pressed={night}
          onClick={() => {
            if (night) sounds.playSparkle();
            else sounds.playSpookyBoo();
            setNight(!night);
          }}
        >
          {night ? <Sun /> : <Moon />}
          {night ? (nl ? 'Dag' : 'Day') : 'Halloween'}
        </button>
        {challenge ? (
          <button
            className="pill"
            onClick={() => {
              setChallenge(null);
              setFeedback(null);
            }}
          >
            <X />
            {nl ? 'Stoppen' : 'Stop'}
          </button>
        ) : (
          <>
            <button className="pill" onClick={() => start(false)}>
              <Search />
              {nl ? 'Zoeken' : 'Find'}
            </button>
            <button className="pill" onClick={() => start(true)}>
              Aa · {nl ? 'Koppel' : 'Match'}
            </button>
          </>
        )}
      </div>

      {challenge ? (
        <div className="lore-stage">
          <button className="clue" onClick={() => sounds.speak(challenge.target.letter, language)}>
            <Volume2 />
            {clue}
          </button>
          <div className="lore-copy" role="status">
            <h2>
              {challenge.lower
                ? nl
                  ? 'Zoek de hoofdletter!'
                  : 'Find the big letter!'
                : nl
                  ? 'Zoek de letter!'
                  : 'Find the letter!'}
            </h2>
            <p>
              {feedback === 'again'
                ? nl
                  ? 'Probeer nog eens!'
                  : 'Try again!'
                : nl
                  ? 'Tik op het juiste vriendje.'
                  : 'Tap the matching friend.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="lore-stage">
          <div className="lore-view">
            <button
              className="round-control"
              aria-label={nl ? 'Vorige letter' : 'Previous letter'}
              onClick={() => choose(ALPHABET_DATA[(index + 25) % 26])}
            >
              <ChevronLeft />
            </button>
            <ToyBoard className="lore-model">
              <button
                data-toy={`letter:${selected.letter}:${lore.color}:${night ? 'night' : 'day'}`}
                aria-label={nl ? 'Hoor de letter' : 'Hear the letter'}
                onClick={() => speakCharacter(selected)}
              >
                <span className="flat-toy">
                  <AlphabetLoreAvatar
                    letter={selected.letter}
                    size="lg"
                    interactive={false}
                    isSpookyHalloween={night}
                  />
                </span>
              </button>
            </ToyBoard>
            <button
              className="round-control"
              aria-label={nl ? 'Volgende letter' : 'Next letter'}
              onClick={() => choose(ALPHABET_DATA[(index + 1) % 26])}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="lore-copy" aria-live="polite">
            <h2>
              {selected.letter} {selected.lower}
            </h2>
            <p>
              {feedback === 'won' ? (nl ? 'Gevonden!' : 'Found it!') : nl ? traits[index] : lore.personality}
            </p>
            <div className="lore-actions">
              <button className="pill" onClick={() => speakCharacter(selected)}>
                <Volume2 />
                {nl ? lore.soundQuoteNl : lore.soundQuote}
              </button>
              <button className="pill" onClick={() => sounds.speak(selected.letter + '! ' + word, language)}>
                {getLetterEmoji(selected, language)} {word}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="alphabet">
        {ALPHABET_DATA.map((item) => (
          <div key={item.letter} className={!challenge && item === selected ? 'current-letter' : ''}>
            <AlphabetLoreAvatar
              letter={item.letter}
              size="sm"
              isSpookyHalloween={night}
              onClick={() => choose(item)}
              language={language}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
