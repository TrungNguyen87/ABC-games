import { useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  House,
  Settings,
  Star,
  Palette,
  Mic,
  HelpCircle,
  X,
  Globe,
} from 'lucide-react';
import type { Language, AppTheme } from '../types/game';
import { fireConfettiBurst } from './ConfettiCanvas';

interface GameHeaderProps {
  onBackToMenu: () => void;
  stars: number;
  streak: number;
  isMuted: boolean;
  onToggleMute: () => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onOpenDeployInfo: () => void;
  onOpenVoiceSettings: () => void;
  language: Language;
  onToggleLanguage: () => void;
  title?: string;
  appTheme?: AppTheme;
  onCycleTheme?: () => void;
}

export default function GameHeader({
  onBackToMenu,
  stars,
  streak,
  isMuted,
  onToggleMute,
  isMusicPlaying,
  onToggleMusic,
  onOpenDeployInfo,
  onOpenVoiceSettings,
  language,
  onToggleLanguage,
  title,
  appTheme = 'sinterklaas',
  onCycleTheme,
}: GameHeaderProps) {
  const settings = useRef<HTMLDialogElement>(null);
  const nl = language === 'nl';
  const theme = {
    sinterklaas: 'Sinterklaas',
    christmas: nl ? 'Kerst' : 'Christmas',
    halloween: 'Halloween',
    autumn: nl ? 'Herfst' : 'Autumn',
    classic: nl ? 'Regenboog' : 'Rainbow',
  }[appTheme];

  return (
    <header className="game-bar">
      {title && (
        <button
          className="round-control"
          onClick={onBackToMenu}
          aria-label={nl ? 'Terug naar spellen' : 'Back to games'}
        >
          <House />
        </button>
      )}
      <button
        className="pill score"
        onClick={(e) => fireConfettiBurst(e.clientX, e.clientY, 'stars')}
        aria-label={stars + (nl ? ' sterren' : ' stars')}
      >
        <Star className="gold-star" />
        {stars}
        {streak > 1 && <small>{streak}×</small>}
      </button>
      {title && <span className="game-title">{title}</span>}
      <div className="bar-actions">
        <button
          className="pill language"
          onClick={onToggleLanguage}
          aria-label={nl ? 'Switch to English' : 'Schakel naar Nederlands'}
        >
          <Globe />
          {language.toUpperCase()}
        </button>
        <button
          className="round-control"
          onClick={onToggleMute}
          aria-label={isMuted ? (nl ? 'Geluid aan' : 'Unmute') : nl ? 'Geluid uit' : 'Mute'}
        >
          {isMuted ? <VolumeX /> : <Volume2 />}
        </button>
        <button
          className="round-control"
          aria-label={nl ? 'Instellingen' : 'Settings'}
          onClick={() => settings.current?.showModal()}
        >
          <Settings />
        </button>
      </div>
      <dialog ref={settings} className="settings panel" aria-labelledby="settings-title">
        <div className="panel-title">
          <h2 id="settings-title">{nl ? 'Instellingen' : 'Settings'}</h2>
          <button
            className="round-control"
            aria-label={nl ? 'Sluiten' : 'Close'}
            onClick={() => settings.current?.close()}
          >
            <X />
          </button>
        </div>
        <button onClick={onToggleMusic} aria-pressed={isMusicPlaying}>
          <Music />
          {nl ? 'Muziek' : 'Music'} <b>{isMusicPlaying ? (nl ? 'Aan' : 'On') : nl ? 'Uit' : 'Off'}</b>
        </button>
        <button onClick={onCycleTheme}>
          <Palette />
          {nl ? 'Spelthema' : 'Game theme'} <b>{theme}</b>
        </button>
        <button
          onClick={() => {
            settings.current?.close();
            onOpenVoiceSettings();
          }}
        >
          <Mic />
          {nl ? 'Stem kiezen' : 'Choose voice'}
        </button>
        <button
          onClick={() => {
            settings.current?.close();
            onOpenDeployInfo();
          }}
        >
          <HelpCircle />
          {nl ? 'Voor ouders' : 'For parents'}
        </button>
      </dialog>
    </header>
  );
}
