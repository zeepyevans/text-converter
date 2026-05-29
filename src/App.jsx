import React, { useState, useEffect, useRef } from 'react';

// System Config Threshold Matrix
const ENGINE_LIMITS = {
  'html-clean': { limit: 500000, name: '🧼 Clean Web HTML' },
  'spaced-list': { limit: 3500, name: '🔹 Social Spaced Layout' },
  'markdown': { limit: 45000, name: '📝 Standard Markdown' },
  'clean': { limit: 15000, name: '✨ Plain Text' }
};

export default function App() {
  // --- Core State Variables ---
  const [title, setTitle] = useState('');
  const [classification, setClassification] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [targetEngine, setTargetEngine] = useState('html-clean');
  const [doubleSpace, setDoubleSpace] = useState(false);
  const [strictCase, setStrictCase] = useState(false);

  // Output and UI Feedback States
  const [formattedOutput, setFormattedOutput] = useState('');
  const [displayTitle, setDisplayTitle] = useState('🌸 Awaiting Your Title');
  const [displayClass, setDisplayClass] = useState('⭐ Awaiting Selection');
  const [copyStatus, setCopyStatus] = useState('📋 Copy Magic Layout');
  const [isSaved, setIsSaved] = useState(false);

  const fileInputRef = useRef(null);

  // --- Load Initial Cached Browser State ---
  useEffect(() => {
    try {
      const recoveryPayload = localStorage.getItem('tc_persistence_cache');
      if (recoveryPayload) {
        const data = JSON.parse(recoveryPayload);
        setTitle(data.title || '');
        setClassification(data.classification || '');
        setBodyText(data.bodyText || '');
        setTargetEngine(data.preset || 'html-clean');
        setDoubleSpace(!!data.ds);
        setStrictCase(!!data.sc);
      }
    } catch (e) {
      console.warn("State storage recovery tracking pipeline reset initialized.", e);
    }
  }, []);

  // --- Auto-Save Sync Engine ---
  useEffect(() => {
    const localPayload = {
      title,
      classification,
      bodyText,
      preset: targetEngine,
      ds: doubleSpace,
      sc: strictCase
    };
    localStorage.setItem('tc_persistence_cache', JSON.stringify(localPayload));
    setIsSaved(true);
    const timer = setTimeout(() => setIsSaved(false), 1000);
    return () => clearTimeout(timer);
  }, [title, classification, bodyText, targetEngine, doubleSpace, strictCase]);

  const isFormValid = title.trim() !== '' && classification !== '' && bodyText.trim() !== '';

  // --- Smart Rules Engine Configuration ---
  const handleProcessEngine = () => {
    if (!isFormValid) return;

    let formattedResult = '';

    setDisplayTitle(`🎀 ${title.trim()}`);
    setDisplayClass(`🌸 ${classification}`);

    switch (targetEngine) {
      case 'html-clean':
        formattedResult = transformEngineCleanHTML(bodyText);
        break;
      case 'spaced-list':
        formattedResult = transformEngineSpacedList(bodyText);
        break;
      case 'markdown':
        formattedResult = transformEngineMarkdown(bodyText);
        break;
      case 'clean':
      default:
        formattedResult = transformEngineStrippedText(bodyText);
        break;
    }

    if (doubleSpace && targetEngine !== 'html-clean') {
      formattedResult = formattedResult.replace(/\n/g, '\n\n').replace(/\n\n\n/g, '\n\n');
    }

    if (strictCase) {
      formattedResult = formattedResult.toLowerCase();
    }

    setFormattedOutput(formattedResult);
  };

  // --- Transformation Core Algorithms Subroutines ---
  const transformEngineCleanHTML = (raw) => {
    let markdownTuned = raw
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/_(.*?)_/g, '<em>$1</em>');

    return markdownTuned.split('\n')
      .map(line => line.trim())
      .filter(line => line !== "")
      .map(line => `<p>${line}</p>`)
      .join('\n');
  };

  const transformEngineSpacedList = (raw) => {
    return raw.split('\n').map(line => {
      let cleanLine = line.trim();
      if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
        return '💖 ' + cleanLine.substring(2);
      }
      return cleanLine;
    }).join('\n\n');
  };

  const transformEngineMarkdown = (raw) => {
    return raw
      .replace(/^#\s+(.*)$/gm, '**$1**')
      .replace(/^##\s+(.*)$/gm, '*$1*')
      .split('\n').map(line => line.trim()).join('\n\n');
  };

  const transformEngineStrippedText = (raw) => {
    return raw
      .replace(/[\*\_\|\#\-\`]/g, '')
      .split('\n').map(line => line.trim()).filter(line => line !== "").join('\n');
  };

  // --- Save Backup JSON File Feature ---
  const executeBackupJsonDownload = () => {
    const dataPackage = {
      title,
      classification,
      bodyText,
      targetPreset: targetEngine,
      modifierDoubleSpace: doubleSpace,
      modifierStrictCase: strictCase,
      savedTimestamp: new Date().toISOString()
    };

    const fileBlob = new Blob([JSON.stringify(dataPackage, null, 2)], { type: 'application/json' });
    const temporaryAnchor = document.createElement('a');
    const documentSlug = title.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'cute_converter_export';

    temporaryAnchor.href = URL.createObjectURL(fileBlob);
    temporaryAnchor.download = `${documentSlug}_backup.json`;
    document.body.appendChild(temporaryAnchor);
    temporaryAnchor.click();
    document.body.removeChild(temporaryAnchor);
  };

  // --- Load Backup JSON File Feature ---
  const executeRestoreJsonUpload = (event) => {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    const contentReader = new FileReader();
    contentReader.onload = function(e) {
      try {
        const parsedPackage = JSON.parse(e.target.result);
        
        setTitle(parsedPackage.title || '');
        setClassification(parsedPackage.classification || '');
        setBodyText(parsedPackage.bodyText || '');
        setTargetEngine(parsedPackage.targetPreset || 'html-clean');
        setDoubleSpace(!!parsedPackage.modifierDoubleSpace);
        setStrictCase(!!parsedPackage.modifierStrictCase);
        
        alert("🌈 Yay! Your cute workspace draft has been loaded perfectly!");
      } catch (err) {
        alert("🌸 Oh no! This JSON file doesn't look quite right.");
      }
    };
    contentReader.readAsText(uploadedFile);
    event.target.value = ''; 
  };

  // --- Prominent Layout Reset Engine Routine ---
  const executeSystemBoardReset = () => {
    if (window.confirm("🌸 Clear everything and start fresh? Your current layout will vanish!")) {
      setTitle('');
      setClassification('');
      setBodyText('');
      setTargetEngine('html-clean');
      setDoubleSpace(false);
      setStrictCase(false);
      setFormattedOutput('');
      setDisplayTitle('🌸 Awaiting Your Title');
      setDisplayClass('Refreshed Board');
      localStorage.removeItem('tc_persistence_cache');
    }
  };

  // --- Clipboard Copy Callback ---
  const handleCopyToClipboard = () => {
    if (!formattedOutput) return;
    navigator.clipboard.writeText(formattedOutput).then(() => {
      setCopyStatus("🌈 Copied Layout to Clipboard!");
      setTimeout(() => setCopyStatus("📋 Copy Magic Layout"), 2500);
    });
  };

  // --- Metrics Calculations ---
  const currentLimit = ENGINE_LIMITS[targetEngine].limit;
  const saturationRatio = Math.min((formattedOutput.length / currentLimit) * 100, 100);
  
  let progressColor = "bg-linear-to-r from-pink-400 via-purple-400 to-indigo-400";
  if (saturationRatio >= 85) progressColor = "bg-linear-to-r from-rose-400 to-red-400";

  return (
    <div className="bg-linear-to-br from-pink-50 via-purple-50 to-sky-50 text-slate-700 font-sans min-h-screen flex flex-col antialiased">
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b-4 border-pink-200 py-4 px-6 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-3xl animate-bounce duration-1000">🌈</span>
            <h1 className="text-2xl font-black tracking-tight bg-linear-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text text-transparent">
              Text Converter <span className="text-xs font-bold px-2.5 py-1 bg-pink-100 text-pink-600 rounded-full ml-1 border border-pink-200 shadow-xs">Super Cute Edition ✨</span>
            </h1>
          </div>
          
          <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
            <div className={`text-xs font-medium text-purple-400 mr-2 flex items-center gap-1 transition-opacity duration-300 ${isSaved ? 'opacity-100' : 'opacity-70'}`}>
              <span className="h-2 w-2 rounded-full bg-pink-400 inline-block animate-ping"></span> Sparkles cached
            </div>
            <button onClick={executeBackupJsonDownload} className="text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-700 px-3 py-2 rounded-xl border-2 border-amber-300 transition-all shadow-xs cursor-pointer active:scale-95">
              ⭐ Save File (.json)
            </button>
            <button onClick={() => fileInputRef.current.click()} className="text-xs font-bold bg-sky-100 hover:bg-sky-200 text-sky-700 px-3 py-2 rounded-xl border-2 border-sky-300 transition-all shadow-xs cursor-pointer active:scale-95">
              🎀 Load File (.json)
            </button>
            <input type="file" ref={fileInputRef} onChange={executeRestoreJsonUpload} accept=".json" className="hidden" />
            <button onClick={executeSystemBoardReset} className="text-xs font-bold bg-rose-100 hover:bg-rose-200 text-rose-700 px-3 py-2 rounded-xl border-2 border-rose-300 transition-all shadow-xs cursor-pointer active:scale-95">
              🌸 Reset All
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        
        {/* SIDEBAR: USER GUIDE & CONVERTER GLOSSARY */}
        <section className="xl:col-span-1 bg-white/90 border-4 border-purple-200 rounded-3xl p-5 shadow-xs relative overflow-hidden flex flex-col gap-5">
          <div className="absolute top-0 right-0 p-2 text-2xl opacity-20 pointer-events-none select-none">🦄⭐️🔮</div>
          
          <div>
            <h2 className="text-md font-black uppercase tracking-wider text-purple-600 mb-3 flex items-center gap-1.5 border-b-2 border-purple-100 pb-2">
              <span>📚</span> User Guide Book
            </h2>
            <div className="space-y-2 text-xs text-slate-600">
              <p className="bg-gradient-to-r from-pink-50 to-purple-50 p-2.5 rounded-xl border border-purple-100 text-[11px]">
                This sweet little tool morphs rough text blocks into clean, site-ready copy!
              </p>
              <ol className="space-y-2 pt-1">
                <li className="flex gap-2"><span className="font-bold text-pink-500">1.</span> Type a title, pick a category track, and enter your draft.</li>
                <li className="flex gap-2"><span className="font-bold text-purple-500">2.</span> Choose an engine type and custom optional formatting modifiers.</li>
                <li className="flex gap-2"><span className="font-bold text-sky-500">3.</span> Click the big magic run button to process your new layout!</li>
              </ol>
            </div>
          </div>

          {/* NEW EXPLANATION PART: Converter Engine Glossary */}
          <div className="border-t-2 border-dashed border-purple-100 pt-3">
            <h2 className="text-md font-black uppercase tracking-wider text-pink-600 mb-3 flex items-center gap-1.5 border-b-2 border-pink-100 pb-2">
              <span>🧬</span> Engine Glossary
            </h2>
            <div className="space-y-3 text-xs">
              <div className="p-2 hover:bg-pink-50/50 rounded-xl border border-transparent hover:border-pink-100 transition-colors">
                <h4 className="font-black text-pink-500 flex items-center gap-1"><span>🧼</span> Clean Web HTML</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">Turns blank double-returns into clean web paragraph tags (<code className="bg-slate-100 px-1 rounded text-pink-600">&lt;p&gt;</code>) and safely maps bold asterisks to standard strong HTML tags.</p>
              </div>

              <div className="p-2 hover:bg-purple-50/50 rounded-xl border border-transparent hover:border-purple-100 transition-colors">
                <h4 className="font-black text-purple-500 flex items-center gap-1"><span>🔹</span> Social Spaced Layout</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">Perfect for clean reading layouts. It double-spaces regular lines and turns standard hyphens or bullet markers into cute heart icons (<code className="text-pink-400">💖</code>).</p>
              </div>

              <div className="p-2 hover:bg-sky-50/50 rounded-xl border border-transparent hover:border-sky-100 transition-colors">
                <h4 className="font-black text-sky-500 flex items-center gap-1"><span>📝</span> Standard Markdown</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">Cleans up messy text spacing and structures raw heading hashes (<code className="bg-slate-100 px-1 rounded"># Header</code>) into strict bold lines for simple site markdown boards.</p>
              </div>

              <div className="p-2 hover:bg-amber-50/50 rounded-xl border border-transparent hover:border-amber-100 transition-colors">
                <h4 className="font-black text-amber-500 flex items-center gap-1"><span>✨</span> Plain Text Matrix</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">The ultimate filter! It strips away all traces of formatting symbols, markdown hashes, brackets, and stars to give you raw, pure text.</p>
              </div>
            </div>
          </div>
        </section>

        {/* WORKSPACE COLUMNS: INPUT & OUTPUT PANELS */}
        <div className="xl:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          
          {/* COLUMN A: INPUT PANEL */}
          <section className="bg-white/90 p-5 rounded-3xl border-4 border-pink-200 shadow-md flex flex-col space-y-4">
            <div className="border-b-2 border-pink-100 pb-3">
              <h2 className="text-lg font-black text-pink-600 flex items-center gap-1.5"><span>📥</span> Custom Input Pad</h2>
              <p className="text-xs text-slate-400 font-medium">Drop your story parameters and drafting text below!</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-pink-500 uppercase tracking-wider mb-1">Document Title <span className="text-rose-400">*</span></label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="🌸 Name your sweet draft..." className="w-full p-3 bg-pink-50/50 border-2 border-pink-100 rounded-2xl text-sm focus:outline-hidden focus:border-pink-400 transition-all placeholder-pink-300 font-medium" />
              </div>
              <div>
                <label className="block text-xs font-black text-purple-500 uppercase tracking-wider mb-1">Classification Track <span className="text-rose-400">*</span></label>
                <select value={classification} onChange={(e) => setClassification(e.target.value)} className="w-full p-3 bg-purple-50/50 border-2 border-purple-100 rounded-2xl text-sm focus:outline-hidden focus:border-purple-400 transition-all font-medium text-purple-700">
                  <option value="">🔮 Select Category...</option>
                  <option value="Professional / Corporate">👔 Professional Work</option>
                  <option value="Creative / Narrative">🎨 Story Telling</option>
                  <option value="Technical / Markdown">💻 Dev Code Script</option>
                  <option value="General Sandbox">🧸 Playground Fun</option>
                </select>
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              <label className="block text-xs font-black text-sky-500 uppercase tracking-wider mb-1">Source Text Body <span className="text-rose-400">*</span></label>
              <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} placeholder="🧁 Paste your raw text blocks or markdown chapters right here..." className="w-full min-h-[250px] flex-1 p-4 bg-sky-50/30 border-2 border-sky-100 rounded-2xl text-sm focus:outline-hidden focus:border-sky-300 resize-y leading-relaxed placeholder-sky-300 font-medium"></textarea>
            </div>

            {/* Adjustment Toggles */}
            <div className="bg-linear-to-r from-pink-50/70 via-purple-50/70 to-sky-50/70 p-4 rounded-2xl border-2 border-purple-100 space-y-3 shadow-xs">
              <h3 className="text-xs font-black uppercase tracking-wider text-purple-600 flex items-center gap-1"><span>⚙️</span> Engine Optimization Rules</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-xs font-bold text-slate-700">
                  Target Preset Layout
                  <select value={targetEngine} onChange={(e) => setTargetEngine(e.target.value)} className="w-full mt-1.5 p-2 bg-white border-2 border-purple-200 rounded-xl text-xs focus:outline-hidden focus:border-purple-400 text-purple-700 font-medium shadow-xs">
                    <option value="html-clean">Clean Structural Web HTML</option>
                    <option value="spaced-list">Social Spaced Layout</option>
                    <option value="markdown">Standard Formatted Markdown</option>
                    <option value="clean">Stripped Plain Text Matrix</option>
                  </select>
                </label>
                <div className="flex flex-col justify-center space-y-2 pt-2 sm:pt-4">
                  <label className="inline-flex items-center cursor-pointer select-none text-xs font-bold text-slate-600 hover:text-pink-600 transition-colors">
                    <input type="checkbox" checked={doubleSpace} onChange={(e) => setDoubleSpace(e.target.checked)} className="accent-pink-400 h-4 w-4 mr-2 rounded-sm" />
                    Enforce Double-Spacing
                  </label>
                  <label className="inline-flex items-center cursor-pointer select-none text-xs font-bold text-slate-600 hover:text-purple-600 transition-colors">
                    <input type="checkbox" checked={strictCase} onChange={(e) => setStrictCase(e.target.checked)} className="accent-purple-400 h-4 w-4 mr-2 rounded-sm" />
                    Strict Lowercase Output
                  </label>
                </div>
              </div>
            </div>

            {/* Foolproof Form Submit Control Button */}
            <button onClick={handleProcessEngine} disabled={!isFormValid} className={`w-full py-3.5 px-4 font-black text-sm rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-98 ${isFormValid ? 'bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 hover:from-pink-500 hover:via-purple-500 hover:to-sky-500 text-white cursor-pointer hover:shadow-lg' : 'bg-slate-100 text-slate-400 border border-slate-200 disabled:cursor-not-allowed'}`}>
              {isFormValid ? '✨ Run Magic Format Engine ✨' : '🔒 Fill Required Star Fields Above'}
            </button>
          </section>

          {/* COLUMN B: OUTPUT PANEL */}
          <section className="bg-white/90 p-5 rounded-3xl border-4 border-purple-200 shadow-md flex flex-col space-y-4">
            <div className="border-b-2 border-purple-100 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-black text-purple-600 flex items-center gap-1.5"><span>📤</span> Magic Output Box</h2>
                <p className="text-xs text-slate-400 font-medium">Your customized, site-ready clean output layout!</p>
              </div>
              <button onClick={handleCopyToClipboard} className={`inline-flex items-center gap-1.5 text-xs font-black px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer text-white active:scale-95 ${copyStatus.includes('✅') ? 'bg-emerald-500 shadow-emerald-100' : 'bg-linear-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-purple-100'}`}>
                {copyStatus}
              </button>
            </div>

            {/* Metadata Badges Summary */}
            <div className="grid grid-cols-2 gap-4 bg-purple-50/50 p-3 rounded-2xl border-2 border-purple-100 text-xs">
              <div>
                <span className="text-purple-400 block font-bold uppercase tracking-wider text-[9px]">Document Item:</span>
                <span className="font-black text-slate-700 break-words">{displayTitle}</span>
              </div>
              <div>
                <span className="text-purple-400 block font-bold uppercase tracking-wider text-[9px]">Track Routing:</span>
                <span className="font-black text-slate-700 break-words">{displayClass}</span>
              </div>
            </div>

            <div className="flex flex-col flex-1 relative">
              <textarea readOnly value={formattedOutput} placeholder="Your clean web dataset layout compiles over here when form values are ready and processed... ✨" className="w-full flex-1 min-h-[250px] lg:min-h-0 p-4 bg-purple-50/20 border-2 border-purple-100 rounded-2xl text-purple-800 font-mono text-xs leading-relaxed focus:outline-hidden" onClick={(e) => e.target.select()} />
            </div>

            {/* Smart Metrics Analysis and Warnings Gauge */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs">
                <div className="text-slate-500 font-bold">
                  Character Space Budget: <span className="font-black text-purple-600">{formattedOutput.length.toLocaleString()}</span> / <span className="font-bold text-slate-400">{currentLimit.toLocaleString()}</span>
                </div>
                {saturationRatio >= 65 && (
                  <div className="font-black text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border-2 border-rose-200 animate-pulse text-[10px]">
                    🚨 UPPER SPACE FILL LIMIT NEARING!
                  </div>
                )}
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full mt-2 overflow-hidden border-2 border-slate-200 p-0.5">
                <div className={`${progressColor} h-full rounded-full transition-all duration-300`} style={{ width: `${saturationRatio}%` }}></div>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/60 border-t-2 border-pink-100 py-4 px-6 text-center text-xs text-purple-400 font-bold tracking-wide mt-auto">
        Made with 💖 and ✨ for cute document formatting layout adjustments.
      </footer>

    </div>
  );
}