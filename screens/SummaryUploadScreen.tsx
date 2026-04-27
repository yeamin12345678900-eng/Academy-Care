
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const SummaryUploadScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user, showToast, addSummary } = useApp();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Class 10');
  const [price, setPrice] = useState('');
  const [tags, setTags] = useState(['ssc', 'physics', 'revision']);
  const [tagInput, setTagInput] = useState('');
  
  const isAdminOrAuthor = user?.role === 'admin' || user?.role === 'author' || !user; 

  const categories = ['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', 'Admission'];

  if (!isAdminOrAuthor) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-background-light dark:bg-background-dark">
        <div className="size-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
          <span className="material-symbols-outlined !text-4xl">lock</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Denied</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-xs mx-auto">
          Only administrators are allowed to publish book summaries.
        </p>
        <button 
          onClick={() => navigate('/home')}
          className="bg-primary text-white font-bold px-8 py-3 rounded-xl shadow-lg shadow-primary/25"
        >
          Return Home
        </button>
      </div>
    );
  }

  // State for images
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  
  // Files State
  const [audioItems, setAudioItems] = useState<{ id: string; title: string; file: File | null; url: string }[]>([]);
  const [videoItems, setVideoItems] = useState<{ id: string; title: string; file: File | null; url: string }[]>([]);
  const [infographicItems, setInfographicItems] = useState<{ id: string; title: string; file: File | null; url: string }[]>([]);
  const [mainPdfFile, setMainPdfFile] = useState<File | null>(null);
  const [previewPdfFile, setPreviewPdfFile] = useState<File | null>(null);
  
  // Interactive Tools State
  const [flashcardGroups, setFlashcardGroups] = useState<{ id: string; title: string; cards: { id: string; front: string; back: string }[] }[]>([{ id: '1', title: 'Default Deck', cards: [] }]);
  const [quizGroups, setQuizGroups] = useState<{ id: string; title: string; questions: { id: string; question: string; options: string[]; answer: string }[] }[]>([{ id: '1', title: 'Default Quiz', questions: [] }]);
  const [chatContext, setChatContext] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mainPdfInputRef = useRef<HTMLInputElement>(null);
  const previewPdfInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const infographicInputRef = useRef<HTMLInputElement>(null);
  const pageInputRef = useRef<HTMLInputElement>(null);
  const previewPageInputRef = useRef<HTMLInputElement>(null);

  // Book Page images (from Canva)
  const [bookPages, setBookPages] = useState<string[]>([]);
  const [previewBookPages, setPreviewBookPages] = useState<string[]>([]);

  // Handlers
  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newImages = Array.from(e.target.files).map(file => URL.createObjectURL(file as Blob));
      setPreviewImages(prev => [...prev, ...newImages]);
    }
  };

  const triggerImageUpload = () => fileInputRef.current?.click();

  const handlePageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newPages = Array.from(e.target.files).map(file => URL.createObjectURL(file as Blob));
      setBookPages(prev => [...prev, ...newPages]);
    }
  };

  const removePage = (index: number) => {
    setBookPages(prev => prev.filter((_, i) => i !== index));
  };

  const movePage = (index: number, direction: 'up' | 'down') => {
    const newPages = [...bookPages];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newPages.length) return;
    [newPages[index], newPages[targetIdx]] = [newPages[targetIdx], newPages[index]];
    setBookPages(newPages);
  };
  
  const triggerPageUpload = () => pageInputRef.current?.click();
  const triggerPreviewPageUpload = () => previewPageInputRef.current?.click();

  const handlePreviewPageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newPages = Array.from(e.target.files).map(file => URL.createObjectURL(file as Blob));
      setPreviewBookPages(prev => [...prev, ...newPages]);
    }
  };

  const removePreviewPage = (index: number) => {
    setPreviewBookPages(prev => prev.filter((_, i) => i !== index));
  };

  const triggerAudioUpload = () => audioInputRef.current?.click();
  const triggerVideoUpload = () => videoInputRef.current?.click();
  const triggerInfographicUpload = () => infographicInputRef.current?.click();
  const triggerMainPdfUpload = () => mainPdfInputRef.current?.click();

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>, id: string) => { 
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setAudioItems(audioItems.map(item => item.id === id ? { ...item, file, url: URL.createObjectURL(file) } : item));
    } 
  };
  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>, id: string) => { 
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setVideoItems(videoItems.map(item => item.id === id ? { ...item, file, url: URL.createObjectURL(file) } : item));
    } 
  };
  const handleInfographicChange = (e: React.ChangeEvent<HTMLInputElement>, id: string) => { 
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setInfographicItems(infographicItems.map(item => item.id === id ? { ...item, file, url: URL.createObjectURL(file) } : item));
    } 
  };

  const handleMainPdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setMainPdfFile(e.target.files[0]);
  };

  const handlePreviewPdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setPreviewPdfFile(e.target.files[0]);
  };

  const addAudioItem = () => setAudioItems([...audioItems, { id: Math.random().toString(), title: '', file: null, url: '' }]);
  const removeAudioItem = (id: string) => setAudioItems(audioItems.filter(i => i.id !== id));
  const updateAudioTitle = (id: string, title: string) => setAudioItems(audioItems.map(i => i.id === id ? { ...i, title } : i));

  const addVideoItem = () => setVideoItems([...videoItems, { id: Math.random().toString(), title: '', file: null, url: '' }]);
  const removeVideoItem = (id: string) => setVideoItems(videoItems.filter(i => i.id !== id));
  const updateVideoTitle = (id: string, title: string) => setVideoItems(videoItems.map(i => i.id === id ? { ...i, title } : i));

  const addInfographicItem = () => setInfographicItems([...infographicItems, { id: Math.random().toString(), title: '', file: null, url: '' }]);
  const removeInfographicItem = (id: string) => setInfographicItems(infographicItems.filter(i => i.id !== id));
  const updateInfographicTitle = (id: string, title: string) => setInfographicItems(infographicItems.map(i => i.id === id ? { ...i, title } : i));

  const addFlashcardGroup = () => setFlashcardGroups([...flashcardGroups, { id: Math.random().toString(), title: '', cards: [] }]);
  const updateFlashcardGroupTitle = (id: string, title: string) => setFlashcardGroups(flashcardGroups.map(g => g.id === id ? { ...g, title } : g));
  const addFlashcardToGroup = (groupId: string) => setFlashcardGroups(flashcardGroups.map(g => g.id === groupId ? { ...g, cards: [...g.cards, { id: Math.random().toString(), front: '', back: '' }] } : g));
  const updateFlashcardInGroup = (groupId: string, cardId: string, field: 'front' | 'back', value: string) => {
    setFlashcardGroups(flashcardGroups.map(g => g.id === groupId ? { ...g, cards: g.cards.map(c => c.id === cardId ? { ...c, [field]: value } : c) } : g));
  };
  const removeFlashcardFromGroup = (groupId: string, cardId: string) => {
    setFlashcardGroups(flashcardGroups.map(g => g.id === groupId ? { ...g, cards: g.cards.filter(c => c.id !== cardId) } : g));
  };

  const addQuizGroup = () => setQuizGroups([...quizGroups, { id: Math.random().toString(), title: '', questions: [] }]);
  const updateQuizGroupTitle = (id: string, title: string) => setQuizGroups(quizGroups.map(g => g.id === id ? { ...g, title } : g));
  const addQuizQuestionToGroup = (groupId: string) => setQuizGroups(quizGroups.map(g => g.id === groupId ? { ...g, questions: [...g.questions, { id: Math.random().toString(), question: '', options: ['', '', '', ''], answer: '' }] } : g));
  const updateQuizQuestionInGroup = (groupId: string, qId: string, field: string, value: any, optionIdx?: number) => {
    setQuizGroups(quizGroups.map(g => g.id === groupId ? { ...g, questions: g.questions.map(q => {
      if (q.id === qId) {
        if (field === 'options' && optionIdx !== undefined) {
          const newOptions = [...q.options];
          newOptions[optionIdx] = value;
          return { ...q, options: newOptions };
        }
        return { ...q, [field]: value };
      }
      return q;
    }) } : g));
  };
  const removeQuizQuestionFromGroup = (groupId: string, qId: string) => {
    setQuizGroups(quizGroups.map(g => g.id === groupId ? { ...g, questions: g.questions.filter(q => q.id !== qId) } : g));
  };

  const handleSubmit = async () => {
    if (!title || !author || price === '') {
      showToast('Please fill in Title, Author and Price.', 'error');
      return;
    }
    if (previewImages.length === 0) {
      showToast('Please upload at least one cover image.', 'info');
      return;
    }

    setIsPublishing(true);
    try {
      const fullPdfUrl = mainPdfFile ? URL.createObjectURL(mainPdfFile) : undefined;
      const previewPdfUrl = previewPdfFile ? URL.createObjectURL(previewPdfFile) : undefined;
      
      const audioData = audioItems.map(item => ({ id: item.id, title: item.title, url: item.url, type: 'audio' as const }));
      const videoData = videoItems.map(item => ({ id: item.id, title: item.title, url: item.url, type: 'video' as const }));
      const infographicData = infographicItems.map(item => ({ id: item.id, title: item.title, url: item.url, type: 'infographic' as const }));

      const newSummary = {
        id: Math.random().toString(36).substr(2, 9),
        title, author, pages: bookPages.length || parseInt(pages) || 0,
        description, price: parseFloat(price) || 0, category,
        thumbnail: previewImages[0], images: previewImages,
        fullPdfUrl, previewPdfUrl, 
        imagePages: bookPages,
        previewImagePages: previewBookPages,
        audioItems: audioData,
        videoItems: videoData,
        infographicItems: infographicData,
        flashcardGroups,
        quizGroups,
        chatContext,
        rating: 5, sales: 0,
        creator: user ? {
          id: user.id,
          name: user.name,
          role: user.role === 'admin' ? 'Academy Care Official' : 'Academy Care Content Partner',
          avatar: user.avatar,
          followers: '0',
          summariesCount: 1,
          likes: '0',
          bio: user.bio || 'Professional academic content creator.'
        } : {
          id: 'system',
          name: 'Academic Care',
          role: 'Official Content',
          avatar: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?ixlib=rb-1.2.1&auto=format&fit=crop&w=200&q=80',
          followers: '0',
          summariesCount: 1,
          likes: '0',
          bio: 'Official academic summaries.'
        }
      };

      addSummary(newSummary);
      showToast('Summary published successfully!');
      navigate('/admin');
    } catch (error) {
      console.error('Publish error:', error);
      showToast('Failed to publish', 'error');
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background-light dark:bg-background-dark font-display pb-28">
      {/* Top App Bar */}
      <div className="flex items-center p-4 pb-2 justify-between bg-background-light/95 dark:bg-background-dark/95 backdrop-blur-sm sticky top-0 z-10 border-b border-transparent dark:border-slate-800 transition-colors">
        <button onClick={() => navigate('/admin')} className="flex size-12 shrink-0 items-center justify-start text-zinc-900 dark:text-white hover:text-primary transition-colors cursor-pointer">
          <span className="material-symbols-outlined !text-2xl">arrow_back_ios_new</span>
        </button>
        <h2 className="text-zinc-900 dark:text-white text-lg font-bold leading-tight tracking-[-0.015em] flex-1 text-center">Summary Studio</h2>
        <div className="flex w-12 items-center justify-end">
          <button onClick={() => navigate('/admin')} className="text-primary text-base font-bold leading-normal tracking-[0.015em] shrink-0 hover:text-primary/80">Cancel</button>
        </div>
      </div>

      <div className="flex-1 px-4 space-y-8 mt-4 overflow-x-hidden">
        {/* Step 1: Base Info */}
        <section className="space-y-4">
           <div className="flex items-center gap-2 mb-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold">1</span>
              <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Base Information</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex flex-col">
                <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 mb-2">Book Title</p>
                <input className="w-full rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-none p-4 text-base" placeholder="Deep Work" value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label className="flex flex-col">
                <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 mb-2">Author</p>
                <input className="w-full rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-none p-4 text-base" placeholder="Cal Newport" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </label>
           </div>
           <label className="flex flex-col">
                <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 mb-2">Marketplace Description</p>
                <textarea className="w-full rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-none p-4 text-base min-h-[100px]" placeholder="Briefly explain why users should buy this..." value={description} onChange={(e) => setDescription(e.target.value)} />
           </label>
        </section>

        {/* Step 2: Book Pages (Images from Canva) */}
        <section className="space-y-6">
           <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold">2</span>
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Book Pages (from Canva)</h3>
              </div>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-full font-bold uppercase">Shortcut Mode</span>
           </div>
           <div className="bg-zinc-50 dark:bg-zinc-900/30 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                 {bookPages.map((page, idx) => (
                    <div key={idx} className="group relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-zinc-200 dark:border-zinc-800 shadow-lg">
                       <img src={page} alt={`Page ${idx + 1}`} className="w-full h-full object-cover" />
                       <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-md flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex gap-1">
                             <button onClick={() => movePage(idx, 'up')} className="size-6 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/40 transition-colors"><span className="material-symbols-outlined !text-[12px] text-white">arrow_back</span></button>
                             <button onClick={() => movePage(idx, 'down')} className="size-6 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/40 transition-colors"><span className="material-symbols-outlined !text-[12px] text-white">arrow_forward</span></button>
                          </div>
                          <button onClick={() => removePage(idx)} className="size-6 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors"><span className="material-symbols-outlined !text-[12px] text-white">delete</span></button>
                       </div>
                       <div className="absolute top-2 left-2 bg-primary text-white text-[10px] font-black px-2 py-1 rounded-full shadow-lg">PAGE {idx + 1}</div>
                    </div>
                 ))}
                 <button onClick={triggerPageUpload} className="aspect-[3/4] rounded-2xl border-4 border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center gap-3 text-zinc-400 hover:text-primary hover:border-primary transition-all bg-white dark:bg-zinc-900 shadow-sm">
                    <span className="material-symbols-outlined !text-4xl text-zinc-300">add_photo_alternate</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Add Pages</span>
                    <input type="file" multiple accept="image/*" className="hidden" ref={pageInputRef} onChange={handlePageUpload} />
                 </button>
              </div>
           </div>
        </section>

        {/* Demo Preview Pages (Images from Canva) */}
        <section className="space-y-6">
           <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white font-bold">2b</span>
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Demo Preview Pages (Demo)</h3>
              </div>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-1 rounded-full font-bold uppercase">Free Preview</span>
           </div>
           <div className="bg-emerald-50/10 dark:bg-emerald-900/5 rounded-[2.5rem] border border-dashed border-emerald-500/30 p-8">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                 {previewBookPages.map((page, idx) => (
                    <div key={idx} className="group relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-emerald-500/20 shadow-lg">
                       <img src={page} alt={`Preview Page ${idx + 1}`} className="w-full h-full object-cover" />
                       <div className="absolute inset-x-0 bottom-0 p-2 bg-black/60 backdrop-blur-md flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => removePreviewPage(idx)} className="size-6 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 transition-colors"><span className="material-symbols-outlined !text-[12px] text-white">delete</span></button>
                       </div>
                       <div className="absolute top-2 left-2 bg-emerald-500 text-white text-[10px] font-black px-2 py-1 rounded-full shadow-lg">DEMO {idx + 1}</div>
                    </div>
                 ))}
                 <button onClick={triggerPreviewPageUpload} className="aspect-[3/4] rounded-2xl border-4 border-dashed border-emerald-500/20 flex flex-col items-center justify-center gap-3 text-emerald-500/40 hover:text-emerald-500 hover:border-emerald-500 transition-all bg-white dark:bg-zinc-900 shadow-sm">
                    <span className="material-symbols-outlined !text-4xl">assignment_add</span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Add Demo Pages</span>
                    <input type="file" multiple accept="image/*" className="hidden" ref={previewPageInputRef} onChange={handlePreviewPageUpload} />
                 </button>
              </div>
           </div>
        </section>

        {/* Step 3: Assets & Tools */}
        <section className="space-y-6">
           <div className="flex items-center gap-2 mb-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold">3</span>
              <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Assets & Tools</h3>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="py-2">
                 <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 mb-4">Marketplace Cover</p>
                 <div onClick={triggerImageUpload} className="relative aspect-[3/4] rounded-3xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center bg-zinc-50 hover:bg-zinc-100 transition-all cursor-pointer overflow-hidden max-w-[280px]">
                    {previewImages.length > 0 ? (
                       <img src={previewImages[0]} className="w-full h-full object-cover" alt="Cover" />
                    ) : (
                       <>
                         <span className="material-symbols-outlined text-4xl text-zinc-300">add_photo_alternate</span>
                         <p className="text-[10px] font-bold text-zinc-400 mt-2 uppercase">Upload Thumbnail</p>
                       </>
                    )}
                    <input type="file" multiple accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                 </div>
              </div>

              <div className="space-y-6">
                 <div className="space-y-4">
                    <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 text-[10px]">Multimedia Assets (Titled)</p>
                    
                    {/* Audio Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <p className="text-[9px] font-black uppercase text-orange-500">Audio Lessons</p>
                         <button onClick={addAudioItem} className="text-[9px] font-black uppercase text-orange-500 bg-orange-500/10 px-2 py-1 rounded-md transition-all hover:bg-orange-500/20">Add Part</button>
                      </div>
                      <div className="space-y-2">
                        {audioItems.map(item => (
                          <div key={item.id} className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl relative group border border-transparent hover:border-orange-500/30 transition-all">
                             <button onClick={() => removeAudioItem(item.id)} className="absolute -top-1 -right-1 size-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><span className="material-symbols-outlined !text-[12px]">close</span></button>
                             <div className="flex gap-2">
                                <input className="flex-1 bg-white dark:bg-zinc-900 border-none rounded-lg p-2 text-xs font-bold" placeholder="Audio Title (e.g. Chapter 1)" value={item.title} onChange={(e) => updateAudioTitle(item.id, e.target.value)} />
                                <button onClick={() => audioInputRef.current?.click()} className="size-8 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center shrink-0">
                                   <span className="material-symbols-outlined !text-sm">{item.file ? 'check_circle' : 'upload'}</span>
                                </button>
                                <input type="file" accept="audio/*" className="hidden" ref={audioInputRef} onChange={(e) => handleAudioChange(e, item.id)} />
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Video Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <p className="text-[9px] font-black uppercase text-blue-500">Video Tutorials</p>
                         <button onClick={addVideoItem} className="text-[9px] font-black uppercase text-blue-500 bg-blue-500/10 px-2 py-1 rounded-md transition-all hover:bg-blue-500/20">Add Part</button>
                      </div>
                      <div className="space-y-2">
                        {videoItems.map(item => (
                          <div key={item.id} className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl relative group border border-transparent hover:border-blue-500/30 transition-all">
                             <button onClick={() => removeVideoItem(item.id)} className="absolute -top-1 -right-1 size-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><span className="material-symbols-outlined !text-[12px]">close</span></button>
                             <div className="flex gap-2">
                                <input className="flex-1 bg-white dark:bg-zinc-900 border-none rounded-lg p-2 text-xs font-bold" placeholder="Video Title (e.g. Visualization)" value={item.title} onChange={(e) => updateVideoTitle(item.id, e.target.value)} />
                                <button onClick={() => videoInputRef.current?.click()} className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                                   <span className="material-symbols-outlined !text-sm">{item.file ? 'check_circle' : 'upload'}</span>
                                </button>
                                <input type="file" accept="video/*" className="hidden" ref={videoInputRef} onChange={(e) => handleVideoChange(e, item.id)} />
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Infographic Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                         <p className="text-[9px] font-black uppercase text-pink-500">Infographics</p>
                         <button onClick={addInfographicItem} className="text-[9px] font-black uppercase text-pink-500 bg-pink-500/10 px-2 py-1 rounded-md transition-all hover:bg-pink-500/20">Add Chart</button>
                      </div>
                      <div className="space-y-2">
                        {infographicItems.map(item => (
                          <div key={item.id} className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl relative group border border-transparent hover:border-pink-500/30 transition-all">
                             <button onClick={() => removeInfographicItem(item.id)} className="absolute -top-1 -right-1 size-5 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><span className="material-symbols-outlined !text-[12px]">close</span></button>
                             <div className="flex gap-2">
                                <input className="flex-1 bg-white dark:bg-zinc-900 border-none rounded-lg p-2 text-xs font-bold" placeholder="Infographic Title" value={item.title} onChange={(e) => updateInfographicTitle(item.id, e.target.value)} />
                                <button onClick={() => infographicInputRef.current?.click()} className="size-8 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0">
                                   <span className="material-symbols-outlined !text-sm">{item.file ? 'check_circle' : 'upload'}</span>
                                </button>
                                <input type="file" accept="image/*" className="hidden" ref={infographicInputRef} onChange={(e) => handleInfographicChange(e, item.id)} />
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <p className="text-zinc-500 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest pl-1 text-[10px] mt-6">Full PDF Version</p>
                    <button onClick={triggerMainPdfUpload} className="p-4 w-full bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center gap-3 hover:bg-primary/5 transition-colors group text-zinc-900 dark:text-white">
                      <div className="size-10 rounded-xl bg-slate-500/10 text-slate-500 flex items-center justify-center group-hover:scale-110 transition-transform"><span className="material-symbols-outlined">picture_as_pdf</span></div>
                      <div className="text-left overflow-hidden">
                         <p className="text-xs font-bold truncate">{mainPdfFile ? mainPdfFile.name : 'Full PDF'}</p>
                         <p className="text-[9px] text-zinc-400 uppercase font-black">Secure Document</p>
                      </div>
                    </button>
                    <input type="file" accept=".pdf" className="hidden" ref={mainPdfInputRef} onChange={handleMainPdfChange} />
                 </div>

                 <div className="bg-zinc-100 dark:bg-zinc-800 p-6 rounded-[2rem] space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Pricing & Category</p>
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-white dark:bg-zinc-900 px-4 py-3 rounded-2xl flex items-center">
                          <span className="text-zinc-300 text-sm font-bold mr-2">৳</span>
                          <input type="number" className="w-full bg-transparent border-none p-0 font-bold text-sm text-zinc-900 dark:text-white focus:ring-0" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} />
                       </div>
                       <select className="bg-white dark:bg-zinc-900 px-4 py-3 rounded-2xl border-none text-xs font-bold text-zinc-900 dark:text-white focus:ring-0" value={category} onChange={(e) => setCategory(e.target.value)}>
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                    </div>
                 </div>
              </div>
           </div>
        </section>

        {/* Step 4: Interactive Tools */}
        <section className="space-y-6">
           <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[10px] text-white font-bold">4</span>
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-400">Interactive Studio Tools</h3>
              </div>
              <div className="flex gap-2">
                 <button onClick={addFlashcardGroup} className="bg-purple-500 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full shadow-lg shadow-purple-500/20">Add Deck</button>
                 <button onClick={addQuizGroup} className="bg-emerald-500 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-full shadow-lg shadow-emerald-500/20">Add Quiz</button>
              </div>
           </div>

           <div className="space-y-8">
              {/* Flashcard Groups */}
              {flashcardGroups.map(group => (
                <div key={group.id} className="bg-white dark:bg-zinc-900 p-6 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 relative group/section">
                   <div className="flex items-center justify-between mb-6">
                      <div className="flex-1 mr-4">
                         <p className="text-[10px] font-black uppercase text-purple-500/60 mb-1">Flashcard Deck Title</p>
                         <input className="w-full bg-transparent border-b-2 border-zinc-100 dark:border-zinc-800 p-0 py-2 text-xl font-black text-zinc-900 dark:text-white focus:border-purple-500 outline-none transition-all" placeholder="e.g. Biology Concepts" value={group.title} onChange={(e) => updateFlashcardGroupTitle(group.id, e.target.value)} />
                      </div>
                      <button onClick={() => setFlashcardGroups(flashcardGroups.filter(g => g.id !== group.id))} className="text-zinc-300 hover:text-red-500 transition-colors"><span className="material-symbols-outlined">delete</span></button>
                   </div>
                   
                   <div className="space-y-3 mb-6 pl-4 border-l-2 border-purple-500/10">
                      {group.cards.map((card) => (
                         <div key={card.id} className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl space-y-3 relative group border border-zinc-100 dark:border-zinc-800">
                            <button onClick={() => removeFlashcardFromGroup(group.id, card.id)} className="absolute top-2 right-2 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><span className="material-symbols-outlined !text-lg">close</span></button>
                            <input className="w-full bg-white dark:bg-zinc-900 border-none rounded-xl p-3 text-xs font-bold text-zinc-900 dark:text-white" placeholder="Front" value={card.front} onChange={(e) => updateFlashcardInGroup(group.id, card.id, 'front', e.target.value)} />
                            <textarea className="w-full bg-white dark:bg-zinc-900 border-none rounded-xl p-3 text-xs min-h-[60px] text-zinc-900 dark:text-white" placeholder="Back" value={card.back} onChange={(e) => updateFlashcardInGroup(group.id, card.id, 'back', e.target.value)} />
                         </div>
                      ))}
                      <button onClick={() => addFlashcardToGroup(group.id)} className="w-full py-4 rounded-3xl border-2 border-dashed border-purple-500/30 text-purple-500 text-[10px] font-black hover:bg-purple-500/10 transition-all flex items-center justify-center gap-2">
                         <span className="material-symbols-outlined text-sm">add_circle</span>
                         ADD CARD TO DECK
                      </button>
                   </div>
                </div>
              ))}

              {/* Quiz Groups */}
              {quizGroups.map(group => (
                <div key={group.id} className="bg-white dark:bg-zinc-900 p-6 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 relative">
                   <div className="flex items-center justify-between mb-6">
                      <div className="flex-1 mr-4">
                         <p className="text-[10px] font-black uppercase text-emerald-500/60 mb-1">Quiz Section Title</p>
                         <input className="w-full bg-transparent border-b-2 border-zinc-100 dark:border-zinc-800 p-0 py-2 text-xl font-black text-zinc-900 dark:text-white focus:border-emerald-500 outline-none transition-all" placeholder="e.g. Chapter 1 Quiz" value={group.title} onChange={(e) => updateQuizGroupTitle(group.id, e.target.value)} />
                      </div>
                      <button onClick={() => setQuizGroups(quizGroups.filter(g => g.id !== group.id))} className="text-zinc-300 hover:text-red-500 transition-colors"><span className="material-symbols-outlined">delete</span></button>
                   </div>
                   
                   <div className="space-y-4 mb-6 pl-4 border-l-2 border-emerald-500/10">
                      {group.questions.map((q, idx) => (
                         <div key={q.id} className="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl relative group border border-zinc-100 dark:border-zinc-800 space-y-3">
                             <div className="absolute -top-2 -left-2 bg-zinc-900 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-zinc-800 z-10">{idx + 1}</div>
                             <button onClick={() => removeQuizQuestionFromGroup(group.id, q.id)} className="absolute top-2 right-2 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><span className="material-symbols-outlined !text-lg">close</span></button>
                             <input className="w-full bg-white dark:bg-zinc-900 border-none rounded-xl p-3 text-xs font-bold text-zinc-900 dark:text-white" placeholder="Question" value={q.question} onChange={(e) => updateQuizQuestionInGroup(group.id, q.id, 'question', e.target.value)} />
                             <div className="grid grid-cols-2 gap-2">
                               {q.options.map((opt, idx) => (
                                  <input key={idx} className="bg-white dark:bg-zinc-900 border-none rounded-lg p-2 text-[10px] text-zinc-900 dark:text-white" placeholder={`Opt ${idx + 1}`} value={opt} onChange={(e) => updateQuizQuestionInGroup(group.id, q.id, 'options', e.target.value, idx)} />
                               ))}
                            </div>
                            <select className="w-full bg-primary/5 text-primary border-none rounded-xl p-2 text-[10px] font-bold" value={q.answer} onChange={(e) => updateQuizQuestionInGroup(group.id, q.id, 'answer', e.target.value)}>
                               <option value="">Correct Answer</option>
                               {q.options.map((opt, idx) => <option key={idx} value={opt}>{opt || `Option ${idx+1}`}</option>)}
                            </select>
                         </div>
                      ))}
                      <button onClick={() => addQuizQuestionToGroup(group.id)} className="w-full py-4 rounded-3xl border-2 border-dashed border-emerald-500/30 text-emerald-500 text-[10px] font-black hover:bg-emerald-500/10 transition-all flex items-center justify-center gap-2">
                         <span className="material-symbols-outlined text-sm">add_circle</span>
                         ADD QUESTION
                      </button>
                   </div>
                </div>
              ))}
           </div>
           {/* AI Context */}
           <div className="bg-zinc-900 rounded-[2.5rem] p-8 border border-zinc-800">
              <h4 className="text-white font-bold flex items-center gap-2 mb-4"><span className="material-symbols-outlined text-primary">smart_toy</span>AI Context</h4>
              <textarea className="w-full h-32 bg-zinc-800 rounded-2xl border-none p-4 text-sm text-zinc-300 focus:ring-2 focus:ring-primary/50" placeholder="Extra knowledge for the AI chatbot..." value={chatContext} onChange={(e) => setChatContext(e.target.value)} />
           </div>
        </section>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 z-30 max-w-lg mx-auto">
        <button onClick={handleSubmit} disabled={isPublishing} className="w-full rounded-2xl bg-primary py-5 text-center text-base font-bold text-white shadow-2xl shadow-primary/30 disabled:opacity-50 transition-all flex items-center justify-center gap-2">
          {isPublishing ? 'Publishing...' : 'Publish Secure Digital Summary'}
        </button>
      </div>
    </div>
  );
};

export default SummaryUploadScreen;
