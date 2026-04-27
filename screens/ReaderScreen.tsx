
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Document, Page, pdfjs } from 'react-pdf';
import DOMPurify from 'dompurify';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set worker for react-pdf - Using a local-ish or reliable CDN link
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const ReaderScreen: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { summaries, purchasedSummaries, showToast } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pdfData, setPdfData] = useState<Blob | null>(null);
  const [isLoadingPdf, setIsLoadingPdf] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  const summary = summaries.find(s => s.id === id);
  const [currentPage, setCurrentPage] = useState(1);
  const isPurchased = id && purchasedSummaries.includes(id);
  const isPreview = searchParams.get('preview') === 'true';

  const currentPages = useMemo(() => {
    if (!summary) return [];
    if (!isPurchased && isPreview) {
      if (summary.previewImagePages && summary.previewImagePages.length > 0) {
        return summary.previewImagePages;
      }
      // If no preview specific pages, show first 2 pages as preview
      const pages = summary.imagePages || [];
      return pages.slice(0, 2);
    }
    return summary.imagePages || [];
  }, [summary, isPurchased, isPreview]);

  const totalPages = currentPages.length > 0
    ? currentPages.length
    : (!isPurchased && isPreview && summary?.digitalContent)
      ? Math.min(2, summary.digitalContent.pages.length)
      : summary?.digitalContent 
        ? summary.digitalContent.pages.length 
        : (summary?.pages || 0);
  
  const digitalPage = useMemo(() => {
    if (!summary?.digitalContent) return null;
    const pages = summary.digitalContent.pages;
    if (!isPurchased && isPreview) {
       return pages.slice(0, 2)[currentPage - 1];
    }
    return pages[currentPage - 1];
  }, [summary, isPurchased, isPreview, currentPage]);
  
   const [showStudio, setShowStudio] = useState(false);
   const [activeFeature, setActiveFeature] = useState<'audio' | 'video' | 'flashcards' | 'quiz' | 'infographic' | null>(null);
   const [selectedItem, setSelectedItem] = useState<{ id: string; title: string; url: string; qGroups?: any; fGroups?: any } | null>(null);
   const [isControlsVisible, setIsControlsVisible] = useState(true);
  const [isZoomed, setIsZoomed] = useState(false);

  // Initialize feature from URL
  useEffect(() => {
    const feature = searchParams.get('feature') as any;
    if (feature && ['audio', 'video', 'flashcards', 'quiz', 'infographic'].includes(feature)) {
      setActiveFeature(feature);
    }
  }, [searchParams]);

  // Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [selectedAudio, setSelectedAudio] = useState<{ id: string; title: string; url: string } | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (activeFeature === 'audio' && !selectedAudio && summary) {
       if (summary.audioItems && summary.audioItems.length > 0) {
          setSelectedAudio(summary.audioItems[0]);
       } else if (summary.audioUrl) {
          setSelectedAudio({ id: 'main', title: 'Audio Overview', url: summary.audioUrl });
       }
    }
  }, [activeFeature, summary, selectedAudio]);

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        // Ensure src is valid before playing
        if (audioRef.current.src) {
           audioRef.current.play().catch(err => {
              console.error("Audio Playback Error:", err);
              showToast("Playback error. Please try again.", "error");
           });
        }
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipAudio = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, Math.min(audioRef.current.duration, audioRef.current.currentTime + seconds));
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || !isFinite(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle src change cleanup
  useEffect(() => {
    if (audioRef.current) {
       audioRef.current.load(); // Force load on src change
       if (isPlaying) {
          audioRef.current.play().catch(() => setIsPlaying(false));
       }
    }
  }, [selectedAudio?.url]);

  const toggleControls = () => setIsControlsVisible(prev => !prev);
  const toggleZoom = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsZoomed(prev => !prev);
    if (!isZoomed) setIsControlsVisible(false);
  };

  const pdfUrl = useMemo(() => {
    if (!summary) return null;
    if (isPreview && !isPurchased) return summary.previewPdfUrl;
    return summary.fullPdfUrl || summary.previewPdfUrl;
  }, [summary, isPreview, isPurchased]);

  // Fetch PDF as Blob to prevent browser-level download intercepts
  useEffect(() => {
    const fetchPdf = async () => {
      if (!pdfUrl) return;
      setIsLoadingPdf(true);
      setLoadError(null);
      try {
        const response = await fetch(pdfUrl);
        if (!response.ok) throw new Error('Failed to fetch content');
        const blob = await response.blob();
        setPdfData(blob);
      } catch (err) {
        console.error('PDF Fetch Error:', err);
        setLoadError('Content could not be loaded safely. Please refresh.');
      } finally {
        setIsLoadingPdf(false);
      }
    };

    fetchPdf();
  }, [pdfUrl]);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (!isPurchased && !isPreview) {
      showToast('You must purchase this summary to read it in full.', 'error');
      navigate(`/details/${id}`);
    }
  }, [isPurchased, isPreview, id, navigate, showToast]);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    // We already have summary.pages but this is a double check
    console.log('PDF Loaded with', numPages, 'pages');
  };

  if (!summary) return null;

  return (
    <div 
      className="flex flex-col h-full bg-[#0a0502] transition-colors duration-500 overflow-hidden select-none relative"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Immersive Background Blur Layers */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] right-[-10%] size-[60vw] bg-primary/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] size-[60vw] bg-emerald-500/10 rounded-full blur-[100px]" />
      </div>

      {/* Top Header */}
      <AnimatePresence>
        {isControlsVisible && (
          <motion.div 
            initial={{ y: -100 }}
            animate={{ y: 0 }}
            exit={{ y: -100 }}
            className="z-50 flex items-center justify-between p-4 px-6 border-b bg-black/60 backdrop-blur-xl border-white/5 absolute top-0 left-0 right-0"
          >
            <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full hover:bg-white/10 text-white transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
            
            <div className="flex-1 text-center px-4">
                <h1 className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/80 mb-0.5">
                  {(!isPurchased && isPreview) ? (
                    <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-sm mr-2">PREVIEW MODE</span>
                  ) : summary.category}
                </h1>
                <p className="text-xs font-bold truncate max-w-[200px] mx-auto text-white">{summary.title}</p>
            </div>

              <div className="flex items-center gap-2">
                <button 
                    onClick={(e) => { e.stopPropagation(); setShowStudio(true); }}
                    className={`size-10 flex items-center justify-center rounded-full transition-colors ${showStudio ? 'bg-primary text-white' : 'hover:bg-white/10 text-white'}`}
                    title="Advanced Tools"
                >
                  <span className="material-symbols-outlined text-[24px]">auto_awesome</span>
                </button>
              </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Progress Indicator (Subtle) */}
      <div className="absolute top-0 left-0 right-0 z-[51] h-0.5 bg-white/5 pointer-events-none">
        <motion.div 
           initial={{ width: 0 }}
           animate={{ width: `${(currentPage / totalPages) * 100}%` }}
           className="h-full bg-primary shadow-[0_0_10px_rgba(255,99,33,0.5)]"
        />
      </div>

      {/* Content View Container */}
      <div 
        className="relative flex-1 flex flex-col justify-center items-center overflow-hidden cursor-pointer bg-[#0a0502]" 
        ref={containerRef}
        onClick={toggleControls}
      >
        {/* Free Preview Banner */}
        {isPreview && !isPurchased && (
          <div className="absolute top-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex items-center justify-between z-20">
             <div className="flex items-center gap-4">
                <div className="size-10 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
                   <span className="material-symbols-outlined !text-xl">visibility</span>
                </div>
                <div>
                   <p className="text-[10px] font-black text-primary tracking-[0.2em] mb-0.5">PREVIEW MODE</p>
                   <p className="text-sm font-bold text-white">Unlock Full Content</p>
                </div>
             </div>
             <button 
               onClick={(e) => {
                 e.stopPropagation();
                 navigate(`/checkout/${id}`);
               }}
               className="bg-primary text-white text-xs font-black px-5 py-2.5 rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all"
             >
                PURCHASE
             </button>
          </div>
        )}

        {currentPages.length > 0 ? (
          /* NEW: IMAGE PAGES READER (Canva Shortcut) */
          <div className={`w-full h-full flex flex-col items-center ${isZoomed ? 'overflow-y-auto' : 'justify-center'} p-2 md:p-8 no-scrollbar transition-all duration-500`}>
             <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage}
                  initial={{ opacity: 0, x: 50, scale: 0.95 }}
                  animate={{ 
                    opacity: 1, 
                    x: 0, 
                    scale: 1,
                    width: isZoomed ? '100%' : 'auto',
                    height: isZoomed ? 'auto' : '100%'
                  }}
                  exit={{ opacity: 0, x: -50, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 150 }}
                  className="relative shadow-[0_40px_80px_-15px_rgba(0,0,0,0.6)]"
                >
                   <img 
                      src={currentPages[currentPage - 1]} 
                      alt={`Page ${currentPage}`} 
                      className={`rounded-xl md:rounded-3xl pointer-events-none transition-all duration-500 ${isZoomed ? 'w-full' : 'h-full max-w-full object-contain'}`}
                   />
                </motion.div>
             </AnimatePresence>

             {/* Dynamic Zoom Toggle Button */}
             <AnimatePresence>
               {isControlsVisible && (
                 <motion.button 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    onClick={toggleZoom}
                    className="fixed bottom-28 right-6 size-12 rounded-full bg-primary text-white shadow-2xl flex items-center justify-center z-[70] hover:scale-110 active:scale-95 transition-all"
                 >
                    <span className="material-symbols-outlined !text-2xl">
                       {isZoomed ? 'zoom_out_map' : 'zoom_in'}
                    </span>
                 </motion.button>
               )}
             </AnimatePresence>
          </div>
        ) : summary.digitalContent ? (
          /* DIGITAL CANVAS READER (Canva Style) */
          <div className="w-full h-full flex flex-col items-center justify-start overflow-y-auto no-scrollbar py-20 px-4">
             <AnimatePresence mode="wait">
                <motion.div
                  key={currentPage}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full max-w-2xl min-h-[85vh] rounded-[3rem] shadow-2xl p-8 md:p-16 flex flex-col space-y-12 mx-auto border border-white/10 overflow-hidden bg-white dark:bg-zinc-900"
                  style={{ backgroundColor: digitalPage?.backgroundColor ? digitalPage.backgroundColor : undefined }}
                >
                   {digitalPage?.blocks.map((block) => (
                      <div key={block.id} className="group mb-12 last:mb-0">
                         {block.type === 'heading' && (
                            <h2 className="text-4xl font-[1000] text-zinc-950 dark:text-zinc-50 leading-[1.1] tracking-tight border-l-8 border-primary pl-6" style={block.style}>
                               {block.content}
                            </h2>
                         )}
                         {block.type === 'text' && (
                            <p className="text-zinc-800 dark:text-zinc-300 leading-[1.8] text-lg font-medium" style={block.style}>
                               {block.content}
                            </p>
                         )}
                         {block.type === 'image' && (
                            <div className="rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white dark:border-zinc-800 aspect-video bg-zinc-100 dark:bg-zinc-950 transition-transform duration-500">
                               <img src={block.content} alt="Content" className="w-full h-full object-cover" />
                            </div>
                         )}
                         {block.type === 'highlight' && (
                            <div 
                               className="p-8 rounded-[2.5rem] shadow-xl border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-900/10"
                               style={block.style}
                            >
                               <p className="text-amber-950 dark:text-amber-200 font-black text-xl italic leading-relaxed text-center">
                                  "{block.content}"
                                </p>
                            </div>
                         )}
                         {block.type === 'html' && (
                            <div 
                               className="rich-text-content prose prose-zinc dark:prose-invert max-w-none prose-headings:text-zinc-950 dark:prose-headings:text-zinc-50 prose-p:text-zinc-800 dark:prose-p:text-zinc-300"
                               dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(block.content) }}
                            />
                         )}
                      </div>
                   ))}
                </motion.div>
             </AnimatePresence>
          </div>
        ) : (
          /* LEGACY PDF READER */
          <div className="w-full h-full flex flex-col items-center justify-center p-4">
            {isLoadingPdf ? (
                <div className="flex flex-col items-center justify-center text-white/50 space-y-4">
                    <div className="size-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-xs font-black uppercase tracking-widest text-white/30">Securing Knowledge...</p>
                </div>
            ) : loadError ? (
                <div className="flex flex-col items-center justify-center text-red-400 p-10 text-center bg-white/5 rounded-[2rem] border border-white/5">
                    <span className="material-symbols-outlined text-5xl mb-4">gpp_maybe</span>
                    <p className="font-bold">{loadError}</p>
                    <button onClick={() => window.location.reload()} className="mt-4 px-8 py-3 bg-white/10 rounded-xl text-white text-sm font-bold">Retry Connect</button>
                </div>
            ) : pdfData ? (
               <div className="w-full h-full flex flex-col items-center justify-center relative">
                   <div className="max-w-5xl w-full h-full flex items-center justify-center">
                    <Document
                      file={pdfData}
                      onLoadSuccess={onDocumentLoadSuccess}
                      loading={<div className="size-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>}
                    >
                      <motion.div
                        key={currentPage}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative h-full flex items-center"
                      >
                        <Page 
                          pageNumber={currentPage} 
                          width={containerWidth ? Math.min(containerWidth - 48, 1000) : undefined}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                          className="shadow-[0_60px_100px_-20px_rgba(0,0,0,0.7)] rounded-xl overflow-hidden"
                        />
                        <div className="absolute inset-0 z-10" />
                      </motion.div>
                    </Document>
                   </div>
               </div>
            ) : null}
          </div>
        )}

        {/* Floating Controls (Page Navigation) */}
        <AnimatePresence>
          {isControlsVisible && (
            <div className="fixed bottom-8 left-0 right-0 flex justify-center z-[60] pointer-events-none">
              <motion.div 
                 initial={{ opacity: 0, y: 30 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: 30 }}
                 onClick={(e) => e.stopPropagation()}
                 className="flex items-center gap-4 bg-[#1a1a1a]/95 backdrop-blur-3xl p-1.5 px-6 rounded-full border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] pointer-events-auto"
              >
                  <button 
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    className="size-10 flex items-center justify-center rounded-full bg-white/5 text-white disabled:opacity-10 hover:bg-white/10 active:scale-95 transition-all"
                  >
                    <span className="material-symbols-outlined !text-2xl">chevron_left</span>
                  </button>
                  
                  <div className="flex flex-col items-center min-w-[60px]">
                    <p className="text-sm font-bold text-white tabular-nums tracking-tighter">
                      {currentPage} <span className="text-white/20 px-1">/</span> {totalPages}
                    </p>
                  </div>
                  
                  <button 
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    className="size-10 flex items-center justify-center rounded-full bg-white/5 text-white disabled:opacity-10 hover:bg-white/10 active:scale-95 transition-all"
                  >
                    <span className="material-symbols-outlined !text-2xl">chevron_right</span>
                  </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* NotebookLM Style Studio Overlay */}
      <AnimatePresence>
        {showStudio && (
          <div className="fixed inset-0 z-[100] flex flex-col pointer-events-none">
             {/* Backdrop */}
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowStudio(false)}
               className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
             />

             {/* Bottom Sheet / Side Panel */}
             <motion.div 
               initial={{ y: '100%' }}
               animate={{ y: 0 }}
               exit={{ y: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="absolute bottom-0 left-0 right-0 max-h-[85vh] bg-[#1e1e1e] rounded-t-[32px] overflow-hidden flex flex-col pointer-events-auto shadow-[0_-20px_40px_rgba(0,0,0,0.3)] border-t border-white/10"
             >
                <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mt-3 mb-1 shrink-0" />
                
                <div className="p-6 flex-1 overflow-y-auto no-scrollbar">
                   <div className="flex justify-between items-center mb-8">
                      <div>
                         <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            Advanced Studio
                            <span className="text-[10px] bg-primary/20 text-primary px-2 py-0.5 rounded-md uppercase tracking-widest">Premium</span>
                         </h2>
                         <p className="text-white/40 text-xs mt-1">Interact with your summary in new ways</p>
                      </div>
                      <button onClick={() => setShowStudio(false)} className="size-10 bg-white/5 rounded-full flex items-center justify-center text-white/50">
                         <span className="material-symbols-outlined">close</span>
                      </button>
                   </div>

                   {/* Generate New Section */}
                   <div className="space-y-6">
                      <h3 className="text-xs font-black uppercase tracking-[0.15em] text-white/30">Generate / Explore</h3>
                      
                      <div className="grid grid-cols-1 gap-3">
                         {/* Audio Overview */}
                         <button 
                            onClick={() => (summary.audioItems?.length || summary.audioUrl) ? setActiveFeature('audio') : showToast('Audio overview not uploaded.', 'info')}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#2a2a2a] hover:bg-[#323232] transition-colors border border-white/5 group"
                         >
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <span className="material-symbols-outlined !text-3xl">electric_bolt</span>
                               </div>
                               <div className="text-left">
                                  <p className="font-bold text-white">Audio Lessons</p>
                                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-black mt-0.5">{summary.audioItems?.length || (summary.audioUrl ? 1 : 0)} Parts Available</p>
                               </div>
                            </div>
                            <span className="material-symbols-outlined text-white/20">arrow_forward</span>
                         </button>

                         {/* Video Overview */}
                         <button 
                            onClick={() => (summary.videoItems?.length || summary.videoUrl) ? setActiveFeature('video') : showToast('Video overview not uploaded.', 'info')}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#2a2a2a] hover:bg-[#323232] transition-colors border border-white/5 group"
                         >
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <span className="material-symbols-outlined !text-3xl">video_library</span>
                               </div>
                               <div className="text-left">
                                  <p className="font-bold text-white">Video Tutorials</p>
                                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-black mt-0.5">{summary.videoItems?.length || (summary.videoUrl ? 1 : 0)} Parts Available</p>
                               </div>
                            </div>
                            <span className="material-symbols-outlined text-white/20">arrow_forward</span>
                         </button>

                         {/* Flashcards */}
                         <button 
                            onClick={() => (summary.flashcardGroups?.length || (summary.flashcards && summary.flashcards.length > 0)) ? setActiveFeature('flashcards') : showToast('Flashcards not available.', 'info')}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#2a2a2a] hover:bg-[#323232] transition-colors border border-white/5 group"
                         >
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <span className="material-symbols-outlined !text-3xl">style</span>
                               </div>
                               <div className="text-left">
                                  <p className="font-bold text-white">Flashcard Decks</p>
                                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-black mt-0.5">{summary.flashcardGroups?.length || (summary.flashcards ? 1 : 0)} Decks Available</p>
                               </div>
                            </div>
                            <span className="material-symbols-outlined text-white/20">arrow_forward</span>
                         </button>

                         {/* Quiz */}
                         <button 
                            onClick={() => (summary.quizGroups?.length || (summary.quiz && summary.quiz.length > 0)) ? setActiveFeature('quiz') : showToast('Quiz not available.', 'info')}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#2a2a2a] hover:bg-[#323232] transition-colors border border-white/5 group"
                         >
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <span className="material-symbols-outlined !text-3xl">quiz</span>
                               </div>
                               <div className="text-left">
                                  <p className="font-bold text-white">Interactive Quizzes</p>
                                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-black mt-0.5">{summary.quizGroups?.length || (summary.quiz ? 1 : 0)} Sections Available</p>
                               </div>
                            </div>
                            <span className="material-symbols-outlined text-white/20">arrow_forward</span>
                         </button>

                         {/* Infographic */}
                         <button 
                            onClick={() => (summary.infographicItems?.length || summary.infographicUrl) ? setActiveFeature('infographic') : showToast('Infographic not uploaded.', 'info')}
                            className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#2a2a2a] hover:bg-[#323232] transition-colors border border-white/5 group"
                         >
                            <div className="flex items-center gap-4">
                               <div className="size-12 rounded-xl bg-pink-500/10 text-pink-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                                  <span className="material-symbols-outlined !text-3xl">equalizer</span>
                               </div>
                               <div className="text-left">
                                  <p className="font-bold text-white">Infographics</p>
                                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-black mt-0.5">{summary.infographicItems?.length || (summary.infographicUrl ? 1 : 0)} Charts Available</p>
                               </div>
                            </div>
                            <span className="material-symbols-outlined text-white/20">arrow_forward</span>
                         </button>
                      </div>
                   </div>

                   {/* Generated Media Example Removed as per request */}
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Feature View Modal */}
      <AnimatePresence>
        {activeFeature && (
          <div className={`fixed inset-0 z-[110] flex items-center justify-center ${activeFeature === 'audio' ? 'p-0' : 'p-4'}`}>
             <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setActiveFeature(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
             />
             <motion.div 
               initial={{ y: '100%', opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: '100%', opacity: 0 }}
               transition={{ type: 'spring', damping: 32, stiffness: 320 }}
               className="relative w-full h-full max-w-none bg-[#0f1717] overflow-hidden flex flex-col shadow-2xl"
             >
                {/* Unified Study Modal Header */}
                <div className="p-4 flex items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md z-10">
                   <button onClick={() => setActiveFeature(null)} className="size-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white/70">
                      <span className="material-symbols-outlined">arrow_back</span>
                   </button>
                   <div className="flex-1 text-center truncate px-4">
                      <p className="text-xs font-black uppercase tracking-widest text-white/40 mb-0.5">{activeFeature} Mode</p>
                      <p className="text-sm font-bold text-white truncate">{selectedAudio?.title || summary.title}</p>
                   </div>
                   <div className="size-10" /> {/* Spacer */}
                </div>
                
                <div className="flex-1 overflow-y-auto text-white">
                   {activeFeature === 'audio' && (
                      <div className="h-full flex flex-col bg-gradient-to-b from-[#0f172a] to-black relative">
                         <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-12">
                            {/* Waveform Visualization (NotebookLM style) */}
                            <div className="w-full flex items-center justify-center h-48 gap-1.5 px-4">
                               {[...Array(30)].map((_, i) => (
                                  <motion.div 
                                    key={i}
                                    animate={{ 
                                       height: isPlaying ? [20, 60 + Math.random() * 80, 20] : 4,
                                       opacity: isPlaying ? [0.4, 0.8, 0.4] : 0.2
                                    }}
                                    transition={{ 
                                       repeat: Infinity, 
                                       duration: 0.8 + Math.random() * 0.5,
                                       ease: "easeInOut"
                                    }}
                                    className="w-1 rounded-full bg-blue-400"
                                  />
                               ))}
                               <div className="absolute inset-x-0 h-48 flex items-center justify-center pointer-events-none">
                                  <div className="size-32 rounded-full border border-blue-400/20 animate-ping absolute" />
                                  <div className="size-48 rounded-full border border-blue-400/10 animate-pulse absolute" />
                               </div>
                            </div>

                            {/* Controls Lower Section */}
                            <div className="w-full max-w-md space-y-8">
                               <div className="flex items-center justify-between px-2">
                                  <button 
                                    onClick={() => setPlaybackRate(prev => prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1)}
                                    className="text-xs font-black text-white/40 hover:text-white transition-colors w-12"
                                  >
                                     {playbackRate}X
                                  </button>
                                  <div className="flex items-center gap-6">
                                     <button className="material-symbols-outlined text-white/40 hover:text-white">thumb_up</button>
                                     <button className="material-symbols-outlined text-white/40 hover:text-white">thumb_down</button>
                                  </div>
                               </div>

                               {/* Progress Bar */}
                               <div className="space-y-2">
                                  <div className="relative w-full h-1.5 bg-white/10 rounded-full cursor-pointer group">
                                     <div 
                                       className="absolute top-0 left-0 h-full bg-blue-500 rounded-full"
                                       style={{ width: `${(currentTime / duration) * 100}%` }}
                                     />
                                     <input 
                                       type="range"
                                       min="0"
                                       max={duration}
                                       value={currentTime}
                                       onChange={(e) => {
                                          if (audioRef.current) {
                                             audioRef.current.currentTime = parseFloat(e.target.value);
                                          }
                                       }}
                                       className="absolute inset-0 w-full opacity-0 cursor-pointer"
                                     />
                                  </div>
                                  <div className="flex justify-between text-[10px] font-bold text-white/30 uppercase tracking-widest">
                                     <span>{formatTime(currentTime)}</span>
                                     <span>{formatTime(duration)}</span>
                                  </div>
                               </div>

                               {/* Playback Buttons */}
                               <div className="flex items-center justify-center gap-10">
                                  <button onClick={() => skipAudio(-10)} className="size-12 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-95 transition-all text-white/60">
                                     <span className="material-symbols-outlined !text-3xl">replay_10</span>
                                  </button>
                                  <button 
                                    onClick={toggleAudio}
                                    className="size-20 flex items-center justify-center rounded-full bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_30px_rgba(37,99,235,0.4)] transition-all active:scale-90"
                                  >
                                     <span className="material-symbols-outlined !text-5xl">
                                        {isPlaying ? 'pause' : 'play_arrow'}
                                     </span>
                                  </button>
                                  <button onClick={() => skipAudio(10)} className="size-12 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-95 transition-all text-white/60">
                                     <span className="material-symbols-outlined !text-3xl">forward_10</span>
                                  </button>
                               </div>
                            </div>
                         </div>

                         {/* Part Selector (if multiple) */}
                         {(summary.audioItems?.length || 0) > 1 && (
                            <div className="p-4 bg-black/40 border-t border-white/5">
                               <div className="flex gap-3 overflow-x-auto no-scrollbar py-2">
                                  {summary.audioItems?.map((item, idx) => (
                                     <button 
                                       key={item.id}
                                       onClick={() => {
                                          setSelectedAudio(item);
                                          setIsPlaying(false);
                                       }}
                                       className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all border ${selectedAudio?.id === item.id ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                                     >
                                        Part {idx + 1}
                                     </button>
                                  ))}
                               </div>
                            </div>
                         )}

                         <audio 
                           ref={audioRef}
                           src={selectedAudio?.url}
                           onTimeUpdate={handleTimeUpdate}
                           onLoadedMetadata={handleLoadedMetadata}
                           onPlay={() => setIsPlaying(true)}
                           onPause={() => setIsPlaying(false)}
                           onEnded={() => setIsPlaying(false)}
                           className="hidden"
                         />
                      </div>
                   )}

                   {activeFeature === 'video' && (
                      <div className="space-y-8">
                         {summary.videoItems && summary.videoItems.length > 0 ? (
                            summary.videoItems.map((item, idx) => (
                               <div key={item.id} className="space-y-3">
                                  <p className="text-[10px] font-black uppercase text-blue-400 tracking-widest pl-2">{item.title || `Part ${idx+1}`}</p>
                                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl border border-white/5">
                                     <video controls src={item.url} className="w-full h-full" />
                                  </div>
                                </div>
                             ))
                          ) : (
                             <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl">
                                <video controls src={summary.videoUrl} className="w-full h-full" autoPlay />
                             </div>
                          )}
                       </div>
                    )}

                    {activeFeature === 'flashcards' && (
                       <div className="space-y-12">
                          {summary.flashcardGroups && summary.flashcardGroups.length > 0 ? (
                             summary.flashcardGroups.map((group) => (
                                <div key={group.id} className="space-y-6">
                                   <h4 className="text-xl font-black border-l-4 border-purple-500 pl-4">{group.title}</h4>
                                   <div className="grid grid-cols-1 gap-4">
                                      {group.cards.map((card, i) => (
                                         <div key={card.id} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                                            <p className="text-[10px] font-black uppercase text-purple-400 tracking-widest mb-3">Card #{i+1}</p>
                                            <p className="text-lg font-bold mb-4">{card.front}</p>
                                            <div className="pt-4 border-t border-white/5 text-white/60 text-sm">
                                               {card.back}
                                            </div>
                                         </div>
                                      ))}
                                   </div>
                                </div>
                             ))
                          ) : (
                             summary.flashcards?.map((card, i) => (
                                <div key={card.id} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/50 transition-colors">
                                   <p className="text-[10px] font-black uppercase text-purple-400 tracking-widest mb-3">Card #{i+1}</p>
                                   <p className="text-lg font-bold mb-4">{card.front}</p>
                                   <div className="pt-4 border-t border-white/5 text-white/60 text-sm">
                                      {card.back}
                                   </div>
                                </div>
                             ))
                          )}
                       </div>
                    )}

                    {activeFeature === 'quiz' && (
                       <div className="space-y-12">
                          {summary.quizGroups && summary.quizGroups.length > 0 ? (
                             summary.quizGroups.map((group) => (
                                <div key={group.id} className="space-y-8">
                                   <h4 className="text-xl font-black border-l-4 border-emerald-500 pl-4">{group.title}</h4>
                                   {group.questions.map((q, i) => (
                                      <div key={q.id} className="space-y-4 bg-white/3 p-6 rounded-3xl border border-white/5">
                                         <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Question {i+1}</p>
                                         <h4 className="font-bold text-lg">{q.question}</h4>
                                         <div className="grid grid-cols-1 gap-3">
                                            {q.options.map((opt, idx) => (
                                               <button key={idx} className="p-4 rounded-xl bg-white/5 text-left text-sm hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 transition-all">
                                                  {opt}
                                               </button>
                                            ))}
                                         </div>
                                      </div>
                                   ))}
                                </div>
                             ))
                          ) : (
                             summary.quiz?.map((q, i) => (
                                <div key={q.id} className="space-y-4">
                                   <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">Question {i+1}</p>
                                   <h4 className="font-bold text-lg">{q.question}</h4>
                                   <div className="grid grid-cols-1 gap-3">
                                      {q.options.map((opt, idx) => (
                                         <button key={idx} className="p-4 rounded-xl bg-white/5 text-left text-sm hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/30 transition-all">
                                            {opt}
                                         </button>
                                      ))}
                                   </div>
                                </div>
                             ))
                          )}
                       </div>
                    )}

                    {activeFeature === 'infographic' && (
                       <div className="space-y-8">
                         {summary.infographicItems && summary.infographicItems.length > 0 ? (
                            summary.infographicItems.map((item, idx) => (
                               <div key={item.id} className="space-y-3">
                                  <p className="text-[10px] font-black uppercase text-pink-400 tracking-widest pl-2">{item.title || `Chart ${idx+1}`}</p>
                                  <img src={item.url} alt={item.title} className="w-full rounded-2xl shadow-2xl border border-white/10" />
                               </div>
                            ))
                         ) : (
                            <div className="flex flex-col items-center">
                              <img src={summary.infographicUrl} alt="Infographic" className="w-full rounded-2xl shadow-2xl" />
                            </div>
                         )}
                       </div>
                    )}
                 </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ReaderScreen;
