import { useState, useEffect } from 'react';
import { GameMode, Language, VoiceStyle, AppTheme } from './types/game';
import Playland, { gameTitle } from './components/Playland';
import { sounds } from './utils/soundEffects';
import ConfettiCanvas from './components/ConfettiCanvas';
import CheerCelebration, { triggerKidCheer } from './components/CheerCelebration';
import GameHeader from './components/GameHeader';
import ToyGames from './components/games/ToyGames';
import LetterFriendsGame from './components/games/LetterFriendsGame';
import BalloonPopGame from './components/games/BalloonPopGame';
import MonsterSnackGame from './components/games/MonsterSnackGame';
import AutumnLeavesGame from './components/games/AutumnLeavesGame';
import PuddleSplashGame from './components/games/PuddleSplashGame';
import LetterTraceGame from './components/games/LetterTraceGame';
import PhonicsMatchGame from './components/games/PhonicsMatchGame';
import MusicalPianoGame from './components/games/MusicalPianoGame';
import DutchWorldGame from './components/games/DutchWorldGame';
import StickerBookGame from './components/games/StickerBookGame';
import LoreSpellerGame from './components/games/LoreSpellerGame';
import LoreCharactersGame from './components/games/LoreCharactersGame';
import ToddlerCountingGame from './components/games/ToddlerCountingGame';
import ColorGradingGame from './components/games/ColorGradingGame';
import AlphabetPuzzleGame from './components/games/AlphabetPuzzleGame';
import HalloweenPopGame from './components/games/HalloweenPopGame';
import VoiceSettingsModal from './components/VoiceSettingsModal';
import GitHubPagesModal from './components/GitHubPagesModal';
import './playland.css';

export default function App() {
  const [currentMode, setCurrentMode] = useState<GameMode>('menu');
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('abc_kids_lang');
    return saved === 'en' ? 'en' : 'nl'; // Default to Dutch
  });
  const [appTheme, setAppTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('abc_kids_theme') as AppTheme;
    return saved || 'classic';
  });
  const [voiceStyle, setVoiceStyle] = useState<VoiceStyle>(() => sounds.getVoiceStyle());
  const [stars, setStars] = useState<number>(() => {
    const saved = localStorage.getItem('abc_kids_stars');
    return saved ? parseInt(saved, 10) : 5;
  });
  const [streak, setStreak] = useState<number>(0);
  const [unlockedLetters, setUnlockedLetters] = useState<string[]>(() => {
    const saved = localStorage.getItem('abc_kids_stickers');
    return saved ? JSON.parse(saved) : ['A', 'B', 'C', 'D', 'H'];
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);
  const [showDeployModal, setShowDeployModal] = useState<boolean>(false);
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('abc_kids_stars', stars.toString());
  }, [stars]);

  useEffect(() => {
    localStorage.setItem('abc_kids_stickers', JSON.stringify(unlockedLetters));
  }, [unlockedLetters]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('abc_kids_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('abc_kids_theme', appTheme);
  }, [appTheme]);

  const handleCycleTheme = () => {
    const themes: AppTheme[] = ['sinterklaas', 'christmas', 'halloween', 'autumn', 'classic'];
    const nextIdx = (themes.indexOf(appTheme) + 1) % themes.length;
    const nextTheme = themes[nextIdx];
    setAppTheme(nextTheme);

    const themeNames = {
      sinterklaas: language === 'nl' ? 'Sinterklaas Thema!' : 'Sinterklaas Theme!',
      christmas: language === 'nl' ? 'Kerstmis Thema!' : 'Christmas Theme!',
      halloween: language === 'nl' ? 'Halloween Thema!' : 'Halloween Theme!',
      autumn: language === 'nl' ? 'Herfst Thema!' : 'Autumn Theme!',
      classic: language === 'nl' ? 'Regenboog Thema!' : 'Rainbow Theme!',
    };
    sounds.speak(themeNames[nextTheme], language);
  };

  const handleEarnStar = () => {
    setStars((prev) => prev + 1);
    setStreak((prev) => prev + 1);
    triggerKidCheer({ type: 'star' });
  };

  const handleUnlockSticker = (letter: string) => {
    if (!unlockedLetters.includes(letter)) {
      setUnlockedLetters((prev) => [...prev, letter]);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sounds.setMuted(nextMuted);
  };

  const handleToggleMusic = () => {
    const nextState = sounds.toggleBackgroundMusic();
    setIsMusicPlaying(nextState);
  };

  const handleToggleLanguage = () => {
    const nextLang: Language = language === 'nl' ? 'en' : 'nl';
    setLanguage(nextLang);
    if (nextLang === 'nl') {
      sounds.speak('Nederlands gekozen! Welkom bij ABC Kids!', 'nl');
    } else {
      sounds.speak('English selected! Welcome to ABC Kids!', 'en');
    }
  };

  const handleSelectVoiceStyle = (style: VoiceStyle) => {
    setVoiceStyle(style);
    sounds.setVoiceStyle(style);
  };

  const [page, setPage] = useState(0);
  const currentTitle = gameTitle(currentMode, language);
  const backgrounds = {
    classic: 'from-sky-400 to-blue-600',
    sinterklaas: 'from-red-600 to-amber-900',
    christmas: 'from-emerald-600 to-teal-900',
    halloween: 'from-purple-800 to-slate-950',
    autumn: 'from-amber-500 to-orange-800',
  };

  return (
    <div className={`game-shell bg-gradient-to-b ${backgrounds[appTheme]} ${currentMode === 'menu' ? 'meadow' : ''}`}>
      <ConfettiCanvas />
      <CheerCelebration streak={streak} language={language} />

      <GameHeader
        onBackToMenu={() => {
          setCurrentMode('menu');
          sounds.speak(language === 'nl' ? 'Kies een leuk spelletje!' : 'Pick a fun game!', language);
        }}
        stars={stars}
        streak={streak}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isMusicPlaying={isMusicPlaying}
        onToggleMusic={handleToggleMusic}
        onOpenDeployInfo={() => setShowDeployModal(true)}
        onOpenVoiceSettings={() => setShowVoiceModal(true)}
        language={language}
        onToggleLanguage={handleToggleLanguage}
        title={currentTitle}
        appTheme={appTheme}
        onCycleTheme={handleCycleTheme}
      />

      <main className={currentMode === 'menu' ? 'lobby' : 'play-area'}>
        {currentMode === 'menu' && (
          <Playland language={language} page={page} onPage={setPage} onPlay={mode => {
            sounds.playPop();
            setCurrentMode(mode);
          }}/>
        )}

        {(currentMode === 'animal-pairs' || currentMode === 'duck-pond' || currentMode === 'shape-match') && (
          <ToyGames mode={currentMode} language={language} onEarnStar={handleEarnStar}/>
        )}

        {/* Game 0: Halloween & Alphabet Lore Word Speller */}
        {currentMode === 'lore-speller' && (
          <LoreSpellerGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 0.2: Toddler Counting Game */}
        {currentMode === 'toddler-counting' && (
          <ToddlerCountingGame onEarnStar={handleEarnStar} language={language} />
        )}

        {/* Game 0.3: Color Grading ABC */}
        {currentMode === 'color-grading' && (
          <ColorGradingGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 0.4: Alphabet Puzzle Game */}
        {currentMode === 'alphabet-puzzle' && (
          <AlphabetPuzzleGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 0.45: Halloween Pop Characters Game */}
        {currentMode === 'halloween-pop' && (
          <HalloweenPopGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 0.5: Alphabet Lore Characters Showcase & Playground */}
        {currentMode === 'lore-characters' && (
          <LoreCharactersGame onEarnStar={handleEarnStar} language={language} onUnlockSticker={handleUnlockSticker} />
        )}

        {/* Game 1: Autumn Leaf Catch */}
        {currentMode === 'autumn-leaves' && (
          <AutumnLeavesGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 2: Puddle Splash & Hop */}
        {currentMode === 'puddle-splash' && (
          <PuddleSplashGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 3: Dutch World & Autumn Vocabulary */}
        {currentMode === 'dutch-world' && (
          <DutchWorldGame onEarnStar={handleEarnStar} language={language} />
        )}

        {/* Game 4: Letter Friends */}
        {currentMode === 'letter-friends' && (
          <LetterFriendsGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 5: Balloon Pop ABC */}
        {currentMode === 'balloon-pop' && (
          <BalloonPopGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
            initialTheme={appTheme}
          />
        )}

        {/* Game 6: Feed the Monster */}
        {currentMode === 'monster-snack' && (
          <MonsterSnackGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 7: Letter Tracing */}
        {currentMode === 'letter-trace' && (
          <LetterTraceGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 8: Phonics & Picture Match */}
        {currentMode === 'phonics-match' && (
          <PhonicsMatchGame
            onEarnStar={handleEarnStar}
            onUnlockSticker={handleUnlockSticker}
            language={language}
          />
        )}

        {/* Game 9: Musical Piano */}
        {currentMode === 'music-piano' && (
          <MusicalPianoGame onEarnStar={handleEarnStar} language={language} />
        )}

        {/* Game 10: Sticker Book */}
        {currentMode === 'sticker-book' && (
          <StickerBookGame unlockedLetters={unlockedLetters} language={language} />
        )}
      </main>

      {/* Voice Settings Modal */}
      <VoiceSettingsModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        currentStyle={voiceStyle}
        onSelectStyle={handleSelectVoiceStyle}
        language={language}
      />

      {/* GitHub Pages Deployment & Grown-Ups Modal */}
      <GitHubPagesModal
        isOpen={showDeployModal}
        onClose={() => setShowDeployModal(false)}
      />
    </div>
  );
}
