import React, { useEffect, useState } from 'react';
import { DesignResults } from './components/DesignResults';
import { Footer } from './components/Footer';
import { HomeSection } from './components/HomeSection';
import { ArrowLeftIcon, AlertIcon, SparklesIcon } from './components/Icons';
import { Navbar } from './components/Navbar';
import { RoomAnalysis } from './components/RoomAnalysis';
import { RoomPreferences } from './components/RoomPreferences';
import { RoomUpload } from './components/RoomUpload';
import { StudioStepper } from './components/StudioStepper';
import {
  analyzeRoomPhoto,
  checkAiServiceStatus,
  generateDesignConcept,
  getServiceModeInfo,
} from './services/designService';

const INITIAL_PREFERENCES = {
  roomType: 'Living Room',
  style: 'Modern',
  palette: 'Warm Ivory & Sage',
  furniture: ['Curved Seating / Sofa', 'Natural Oak Woodwork', 'Indoor Botanicals'],
  budget: 'Balanced ($3,000 - $8,000)',
  notes: '',
  dimensions: {
    length: '',
    width: '',
    height: '',
    unit: 'ft',
  },
};

export function App() {
  const [viewMode, setViewMode] = useState('home'); // 'home' | 'studio'
  const [activeNavSection, setActiveNavSection] = useState('home');
  const [studioStep, setStudioStep] = useState(1); // 1: Upload, 2: Preferences, 3: Analysis, 4: Results

  const [imageMeta, setImageMeta] = useState(null);
  const [preferences, setPreferences] = useState(INITIAL_PREFERENCES);

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const [concept, setConcept] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [variationCount, setVariationCount] = useState(1);
  const [liveStatus, setLiveStatus] = useState(null);

  useEffect(() => {
    let active = true;
    checkAiServiceStatus().then((status) => {
      if (active) setLiveStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const scrollToSection = (sectionId) => {
    setActiveNavSection(sectionId);
    setViewMode('home');
    setTimeout(() => {
      if (sectionId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 40);
  };

  const enterStudio = (step = 1) => {
    setViewMode('studio');
    setStudioStep(step);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGalleryStyle = (galleryItem) => {
    setPreferences((prev) => ({
      ...prev,
      roomType: galleryItem.roomType,
      style: galleryItem.style,
      palette: galleryItem.palette,
    }));
    enterStudio(1);
  };

  const handleImageLoaded = (metadata, optionalRoomType) => {
    setImageMeta(metadata);
    setAnalysis(null);
    setConcept(null);
    if (optionalRoomType) {
      setPreferences((prev) => ({ ...prev, roomType: optionalRoomType }));
    }
  };

  const handleClearImage = () => {
    setImageMeta(null);
    setAnalysis(null);
    setConcept(null);
    setStudioStep(1);
  };

  const runAnalysis = async () => {
    if (!imageMeta) return;
    setStudioStep(3);
    setIsAnalyzing(true);
    setAnalysisError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const result = await analyzeRoomPhoto({ imageMeta, preferences });
      setAnalysis(result);
    } catch (err) {
      setAnalysisError(err.message || 'Could not complete room analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const runConceptGeneration = async (nextVariation = 1) => {
    if (!imageMeta) return;
    setStudioStep(4);
    setIsGenerating(true);
    setGenerationError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const result = await generateDesignConcept({
        imageMeta,
        analysis,
        preferences,
        variationIndex: nextVariation,
      });
      setConcept(result);
      setVariationCount(nextVariation);
    } catch (err) {
      setGenerationError(err.message || 'Could not generate illustrative design concept.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    runConceptGeneration(variationCount + 1);
  };

  const handleStartAgain = () => {
    setImageMeta(null);
    setPreferences(INITIAL_PREFERENCES);
    setAnalysis(null);
    setConcept(null);
    setAnalysisError('');
    setGenerationError('');
    setVariationCount(1);
    setStudioStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine highest unlocked step for stepper navigation
  let maxReachableStep = 1;
  if (imageMeta) maxReachableStep = 2;
  if (imageMeta && analysis) maxReachableStep = 3;
  if (imageMeta && concept) maxReachableStep = 4;

  const serviceMode = getServiceModeInfo(liveStatus);

  return (
    <div className="app-root">
      <Navbar
        activeSection={activeNavSection}
        inStudio={viewMode === 'studio'}
        onNavigate={scrollToSection}
        onStartDesigning={() => enterStudio(imageMeta ? studioStep : 1)}
      />

      {serviceMode.isDemoMode ? (
        <div className="demo-mode-strip" role="status" aria-live="polite">
          <div className="container demo-mode-strip-inner">
            <AlertIcon size={16} />
            <span>
              <strong>{serviceMode.label}:</strong> {serviceMode.description}
            </span>
          </div>
        </div>
      ) : (
        <div className="live-mode-strip" role="status" aria-live="polite">
          <div className="container demo-mode-strip-inner">
            <SparklesIcon size={16} />
            <span>
              <strong>{serviceMode.label}:</strong> {serviceMode.description}
            </span>
          </div>
        </div>
      )}

      <main>
        {viewMode === 'home' ? (
          <HomeSection
            onStartDesigning={() => enterStudio(imageMeta ? studioStep : 1)}
            onSelectGalleryStyle={handleSelectGalleryStyle}
          />
        ) : (
          <div className="studio-shell">
            <div className="container">
              <div className="studio-header">
                <div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => scrollToSection('home')}
                    style={{ paddingLeft: 0 }}
                  >
                    <ArrowLeftIcon size={16} />
                    Back to Home
                  </button>
                  <h1 className="heading-section" style={{ marginTop: '0.25rem' }}>
                    RoomRevive Design Studio
                  </h1>
                </div>

                <span className={serviceMode.isDemoMode ? 'badge-amber' : 'badge-sage'}>
                  {serviceMode.isDemoMode
                    ? 'Demo Mode • Simulated AI Previews'
                    : 'Live AI • RoomRevive LoRA'}
                </span>
              </div>

              <StudioStepper
                currentStep={studioStep}
                maxReachableStep={maxReachableStep}
                onStepClick={(step) => setStudioStep(step)}
              />

              {studioStep === 1 && (
                <RoomUpload
                  imageMeta={imageMeta}
                  onImageLoaded={handleImageLoaded}
                  onClearImage={handleClearImage}
                  onNext={() => setStudioStep(2)}
                />
              )}

              {studioStep === 2 && (
                <RoomPreferences
                  preferences={preferences}
                  onChange={setPreferences}
                  onBack={() => setStudioStep(1)}
                  onNext={runAnalysis}
                />
              )}

              {studioStep === 3 && (
                <RoomAnalysis
                  imageMeta={imageMeta}
                  analysis={analysis}
                  isAnalyzing={isAnalyzing}
                  errorMessage={analysisError}
                  onRetryAnalysis={runAnalysis}
                  onBack={() => setStudioStep(2)}
                  onGenerate={() => runConceptGeneration(1)}
                />
              )}

              {studioStep === 4 && (
                <DesignResults
                  imageMeta={imageMeta}
                  preferences={preferences}
                  concept={concept}
                  isGenerating={isGenerating}
                  errorMessage={generationError}
                  onRegenerate={handleRegenerate}
                  onEditPreferences={() => setStudioStep(2)}
                  onStartAgain={handleStartAgain}
                />
              )}
            </div>
          </div>
        )}
      </main>

      <Footer serviceMode={serviceMode} />
    </div>
  );
}

export default App;
