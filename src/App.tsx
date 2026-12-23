import React, { useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { requestCloseSimulation } from './utils/embed';
import { useGameState } from './hooks/useGameState';
import { SplashPage } from './pages/splash/SplashPage';
import { ArenaPage } from './pages/arena/ArenaPage';
import { ResultPage } from './pages/result/ResultPage';
import { PortraitWarning } from './components/PortraitWarning';
import { ObjectivesModal } from './components/ObjectivesModal';
import { TutorialModal } from './components/TutorialModal';
import { toggleMute, getIsMuted, startBGM, stopBGM } from './utils/audio';

export default function App() {
  const {
    pageView,
    currentLevelIndex,
    activeLevel,
    totalLevels,
    levelsForMode,
    score,
    totalMisses,
    answers,
    showFeedback,
    attempts,
    foundHotspot,
    foundHotspotIndices,
    selectedSegmentIndex,
    missClicks,
    startInvestigation,
    handleImageClick,
    handleSegmentClick,
    advanceLevel,
    jumpToLevel,
    restartGame,
    getRank
  } = useGameState();

  const [showFullscreenPrompt, setShowFullscreenPrompt] = useState(() => {
    const isFullscreenSupported = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;
    const isCurrentlyFullscreen = typeof document !== 'undefined' && !!document.fullscreenElement;
    return isFullscreenSupported && !isCurrentlyFullscreen;
  });
  const [showObjectivesModal, setShowObjectivesModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [isOpenedFromSplash, setIsOpenedFromSplash] = useState(false);
  const [isMutedState, setIsMutedState] = useState(getIsMuted());

  const handleStartGame = () => {
    startBGM();
    setIsOpenedFromSplash(true);
    setShowObjectivesModal(true);
  };

  const handleCloseObjectives = () => {
    setShowObjectivesModal(false);
  };

  const handleProceedFromObjectives = () => {
    setShowObjectivesModal(false);
    if (isOpenedFromSplash) {
      setIsOpenedFromSplash(false);
      stopBGM();
      setShowTutorial(true);
    }
  };

  const handleProceedFromTutorial = () => {
    setShowTutorial(false);
    startBGM();
    startInvestigation();
  };

  const enterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen permission denied or not supported by browser", err);
    }
    setShowFullscreenPrompt(false);
  };

  const handleToggleSound = () => {
    const newMuted = toggleMute();
    setIsMutedState(newMuted);
    if (!newMuted && !showTutorial) {
      startBGM();
    }
    if (showTutorial) stopBGM();
  };

  return (
    <div id="app-root" className="h-screen w-screen overflow-hidden bg-[#021324] bg-grid-matrix flex flex-col antialiased text-[#e2eaf4] relative">
      {/* Landscape phone warning banner */}
      <PortraitWarning />

      {/* Global Top-Right Audio Mute/Unmute Toggle (aligned with Top-Left Logo) */}
      <div id="top-right-controls" className="absolute top-3 right-3 sm:top-5 sm:right-5 md:top-6 md:right-6 2xl:top-10 2xl:right-10 z-50 flex items-center gap-2 sm:gap-3 2xl:gap-4">
        <button
          id="btn-audio-toggle"
          type="button"
          onClick={handleToggleSound}
          className="p-2 sm:p-2.5 2xl:p-4 bg-[#041a32]/90 hover:bg-[#062444] backdrop-blur-md border-2 border-[#1f568d]/60 hover:border-[#f0c400]/70 rounded-xl 2xl:rounded-2xl text-[#8fabc6] hover:text-[#f0c400] transition-all cursor-pointer shadow-none hover:scale-105 active:scale-95 flex items-center justify-center select-none"
          title={isMutedState ? "Nyalakan Suara (Unmute)" : "Matikan Suara (Mute)"}
          aria-label={isMutedState ? "Nyalakan Suara" : "Matikan Suara"}
        >
          {isMutedState ? (
            <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 2xl:w-8 2xl:h-8 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 2xl:w-8 2xl:h-8 text-[#f0c400]" />
          )}
        </button>

        {/* Tombol tutup simulasi (menutup modal aplikasi host saat di-embed) */}
        {pageView === 'splash' && (
          <button
            id="btn-close-simulation"
            type="button"
            onClick={() => void requestCloseSimulation()}
            className="p-2 sm:p-2.5 2xl:p-4 bg-[#041a32]/90 hover:bg-[#062444] backdrop-blur-md border-2 border-[#1f568d]/60 hover:border-[#f0c400]/70 rounded-xl 2xl:rounded-2xl text-[#8fabc6] hover:text-[#f0c400] transition-all cursor-pointer shadow-none hover:scale-105 active:scale-95 flex items-center justify-center select-none"
            title="Tutup Simulasi"
            aria-label="Tutup Simulasi"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5 2xl:w-8 2xl:h-8" />
          </button>
        )}
      </div>

      {/* Mode Layar Penuh Modal */}
      {showFullscreenPrompt && (
        <div id="modal-fullscreen-prompt" className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 select-none animate-fadeIn">
          <div id="card-fullscreen-prompt" className="relative max-w-sm w-full mx-auto bg-[#041a32] border-2 border-[#1f568d] shadow-none rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center">
            <h3 className="text-xl sm:text-2xl font-normal text-white tracking-wide mb-2 font-title">
              Mode Layar Penuh
            </h3>
            
            <p className="text-xs sm:text-sm text-[#c8d5e3] font-medium leading-relaxed mb-6">
              Apakah Anda ingin masuk ke mode layar penuh?
            </p>

            <div className="flex items-center gap-3 w-full font-mono">
              <button
                id="btn-fullscreen-yes"
                type="button"
                onClick={enterFullscreen}
                className="flex-1 bg-gradient-to-r from-[#1f568d] via-[#256eb4] to-[#022949] hover:from-[#2877c2] hover:to-[#043660] border border-[#388ce0]/60 text-white font-extrabold py-2.5 rounded-xl transition-all shadow-none active:scale-95 cursor-pointer"
              >
                Yes
              </button>
              
              <button
                id="btn-fullscreen-no"
                type="button"
                onClick={() => setShowFullscreenPrompt(false)}
                className="flex-1 bg-[#062444] hover:bg-[#0d3b6c] border border-[#1f568d]/70 text-[#8fabc6] hover:text-white font-extrabold py-2.5 rounded-xl transition-all active:scale-95 cursor-pointer"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Objectives Modal */}
      <ObjectivesModal
        isOpen={showObjectivesModal}
        onClose={handleCloseObjectives}
        onStart={isOpenedFromSplash ? handleProceedFromObjectives : undefined}
      />
      {showTutorial && <TutorialModal onContinue={handleProceedFromTutorial} />}

      {/* Pages Router */}
      {pageView === 'splash' && (
        <SplashPage onStart={handleStartGame} />
      )}

      {pageView === 'game' && (
        <ArenaPage
          currentLevelIndex={currentLevelIndex}
          activeLevel={activeLevel}
          totalLevels={totalLevels}
          showFeedback={showFeedback}
          score={score}
          attempts={attempts}
          foundHotspot={foundHotspot}
          foundHotspotIndices={foundHotspotIndices}
          selectedSegmentIndex={selectedSegmentIndex}
          missClicks={missClicks}
          answers={answers}
          onImageClick={handleImageClick}
          onSegmentClick={handleSegmentClick}
          onAdvance={advanceLevel}
          onJumpToLevel={jumpToLevel}
          onOpenObjectives={() => {
            setIsOpenedFromSplash(false);
            setShowObjectivesModal(true);
          }}
        />
      )}

      {pageView === 'result' && (
        <ResultPage
          score={score}
          totalMisses={totalMisses}
          answers={answers}
          onRestart={restartGame}
          getRank={getRank}
          levels={levelsForMode}
        />
      )}

      {/* Footer Copyright: Tampil di semua halaman (Splash = hitam, Ingame & Result = putih) */}
      <footer
        className={`fixed bottom-1.5 left-0 right-0 z-40 text-center pointer-events-none select-none text-[10px] sm:text-xs font-['CCRegeneration','CC_Regeneration',sans-serif] tracking-wider ${
          pageView === 'splash' ? 'text-black' : 'text-white'
        }`}
      >
        © Copyright 2026 Pusat Perbukuan
      </footer>
    </div>
  );
}
