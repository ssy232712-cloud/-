/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Copy, 
  Settings, 
  Play, 
  XSquare, 
  RotateCcw, 
  FileText, 
  Info,
  Printer,
  History,
  Palette,
  FileSearch,
  Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type ColorMode = 'B&W' | 'Color';
type PaperSize = 'A4' | 'A3' | 'Letter';
type DuplexMode = 'Simplex' | 'Duplex';

interface CopierSettings {
  count: number;
  color: ColorMode;
  paperSize: PaperSize;
  duplex: DuplexMode;
  zoom: number;
}

interface PrintedJob {
  id: string;
  timestamp: Date;
  settings: CopierSettings;
}

// --- Components ---

export default function App() {
  const [settings, setSettings] = useState<CopierSettings>({
    count: 1,
    color: 'B&W',
    paperSize: 'A4',
    duplex: 'Simplex',
    zoom: 100,
  });

  const [isScanning, setIsScanning] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [history, setHistory] = useState<PrintedJob[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [currentCopyIndex, setCurrentCopyIndex] = useState(0);

  const [isCoverOpen, setIsCoverOpen] = useState(true);
  const [hasDocument, setHasDocument] = useState(false);
  const [docPosition, setDocPosition] = useState({ x: 50, y: 50 });

  const startJob = () => {
    if (isScanning || isPrinting) return;
    if (isCoverOpen) {
      alert('스캐너 덮개를 닫아주세요.');
      return;
    }
    if (!hasDocument) {
      alert('스캐너 유리에 원고가 없습니다.');
      return;
    }
    
    setIsScanning(true);
    setProgress(0);
    setCurrentCopyIndex(0);
  };

  const handleDrag = (_: any, info: any) => {
    // Aligned if within 10px of the top-left corner (0,0)
    const threshold = 15;
    const aligned = Math.abs(info.point.x - info.start.point.x + docPosition.x) < threshold && 
                    Math.abs(info.point.y - info.start.point.y + docPosition.y) < threshold;
    
    // In this simulation, we'll simplify and check the relative movement from the "origin"
    // For a more robust check, we'll just evaluate the current 'x' and 'y' state in a real effect
  };

  const toggleDocument = () => {
    if (!isCoverOpen) {
      alert('덮개를 먼저 열어주세요.');
      return;
    }
    setHasDocument(!hasDocument);
    setDocPosition({ x: 40, y: 40 }); // Initial loose position
  };

  const resetSettings = () => {
    setSettings({
      count: 1,
      color: 'B&W',
      paperSize: 'A4',
      duplex: 'Simplex',
      zoom: 100,
    });
  };

  // Scanning Phase
  useEffect(() => {
    if (isScanning) {
      const timer = setTimeout(() => {
        setIsScanning(false);
        setIsPrinting(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isScanning]);

  // Printing Phase
  useEffect(() => {
    if (isPrinting) {
      const interval = setInterval(() => {
        setProgress((prev) => {
          const increment = 10 / settings.count;
          const next = prev + increment;
          
          if (next >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setIsPrinting(false);
              setHistory(prevHistory => [{
                id: Math.random().toString(36).substring(2, 9),
                timestamp: new Date(),
                settings: { ...settings }
              }, ...prevHistory]);
            }, 500);
            return 100;
          }
          return next;
        });
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isPrinting, settings]);

  // Track progress of individual copies
  useEffect(() => {
      if (isPrinting) {
          const totalSteps = settings.count;
          const currentStep = Math.floor((progress / 100) * totalSteps);
          if (currentStep > currentCopyIndex) {
              setCurrentCopyIndex(currentStep);
          }
      }
  }, [progress, isPrinting, settings.count, currentCopyIndex]);

  return (
    <div className="min-h-screen bg-[#E6E6E6] p-4 md:p-8 font-sans text-[#141414]">
      <header className="max-w-6xl mx-auto mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-2">
            <Copy className="w-8 h-8 text-[#141414]" />
            COPYMASTER <span className="font-light text-gray-500">3000 PRO</span>
          </h1>
          <p className="text-xs font-mono uppercase tracking-widest text-gray-500 mt-1">가상 실습 시뮬레이터</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            title="작업 기록"
            id="history-btn"
          >
            <History className="w-6 h-6" />
          </button>
          <div className="hidden md:block text-right">
            <div className="text-[10px] font-mono text-gray-400 uppercase">상태</div>
            <div className="flex items-center gap-2 justify-end">
              <div className={`w-2 h-2 rounded-full ${isScanning || isPrinting ? 'bg-amber-500 animate-pulse' : 'bg-green-500'}`} />
              <span className="text-xs font-bold uppercase">{isScanning ? '스캔 중' : isPrinting ? '인쇄 중' : '준비됨'}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Scanner Bed */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-6">
          <div className="relative aspect-[16/10] bg-[#D1D1D1] rounded-[24px] p-6 shadow-xl border-t-8 border-gray-400">
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-black/5 rounded-[24px] pointer-events-none" />
            
            {/* The Glass Area */}
            <div className="w-full h-full bg-[#A8B5B1] rounded-lg relative overflow-hidden border border-black/20 shadow-inner flex items-center justify-center">
              <div className="absolute top-2 left-2 text-[10px] text-black/40 font-mono flex items-center gap-2">
                <div className="w-4 h-4 border-t-2 border-l-2 border-black/40" />
                원고를 이곳에 맞춰주세요
              </div>
              
              {/* Draggable Reference Document */}
              <AnimatePresence>
                {hasDocument && (
                  <motion.div 
                    drag={isCoverOpen}
                    dragConstraints={{ left: 0, top: 0, right: 300, bottom: 200 }}
                    dragElastic={0.1}
                    initial={{ opacity: 0, scale: 0.8, x: docPosition.x, y: docPosition.y }}
                    animate={{ opacity: 1, scale: 1, x: docPosition.x, y: docPosition.y }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onDragEnd={(_, info) => {
                       setDocPosition(prev => ({ 
                         x: prev.x + info.offset.x, 
                         y: prev.y + info.offset.y 
                       }));
                    }}
                    className={`absolute w-1/2 h-[80%] bg-white shadow-2xl p-6 flex flex-col gap-3 cursor-grab active:cursor-grabbing z-0 
                      ${Math.abs(docPosition.x) < 15 && Math.abs(docPosition.y) < 15 ? 'ring-4 ring-green-400' : ''}`}
                    title={isCoverOpen ? "드래그하여 위치를 조정하세요" : ""}
                  >
                    <div className="h-3 bg-gray-200 w-3/4" />
                    <div className="h-3 bg-gray-100 w-full" />
                    <div className="h-24 bg-gray-50 w-full border border-gray-100 flex items-center justify-center">
                      <FileText className="w-10 h-10 text-gray-200" />
                    </div>
                    <div className="h-3 bg-gray-100 w-full" />
                    {Math.abs(docPosition.x) < 15 && Math.abs(docPosition.y) < 15 && (
                      <div className="absolute top-1 right-1">
                        <div className="bg-green-500 text-white p-1 rounded-full">
                          <Info className="w-3 h-3" />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Scanning Light Bar */}
              <AnimatePresence>
                {isScanning && (
                  <motion.div 
                    initial={{ left: '-10%' }}
                    animate={{ left: '110%' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2, ease: "linear" }}
                    className="absolute inset-y-0 w-4 bg-cyan-400 shadow-[0_0_40px_rgba(34,211,238,0.8)] z-20"
                  />
                )}
              </AnimatePresence>

              {/* The Cover Overlay */}
              <motion.div 
                className="absolute inset-0 bg-gray-800 z-30 origin-top shadow-2xl pointer-events-none"
                initial={false}
                animate={{ rotateX: isCoverOpen ? -100 : 0, opacity: isCoverOpen ? 0.3 : 1 }}
                transition={{ type: 'spring', damping: 20, stiffness: 80 }}
              >
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-2 bg-gray-600 rounded-full" />
              </motion.div>
            </div>
            
            <div className="mt-4 flex justify-between items-center">
              <div className="flex gap-4">
                <button 
                  onClick={() => setIsCoverOpen(!isCoverOpen)}
                  className={`px-4 py-2 rounded-full font-bold text-xs uppercase transition-all shadow-md border-b-4 active:border-b-0 active:translate-y-1
                    ${isCoverOpen ? 'bg-gray-700 text-white border-gray-900' : 'bg-white text-gray-800 border-gray-200'}`}
                >
                  {isCoverOpen ? '덮개 닫기' : '덮개 열기'}
                </button>
                <button 
                  onClick={toggleDocument}
                  className={`px-4 py-2 rounded-full font-bold text-xs uppercase transition-all shadow-md border-b-4 active:border-b-0 active:translate-y-1
                    ${hasDocument ? 'bg-red-100 text-red-600 border-red-200' : 'bg-blue-600 text-white border-blue-800'}`}
                >
                  {hasDocument ? '원고 제거' : '원고 놓기'}
                </button>
                {hasDocument && (
                  <button 
                    onClick={() => setDocPosition({ x: 0, y: 0 })}
                    className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-bold text-xs uppercase transition-all shadow-md border-b-4 border-green-200 active:border-b-0 active:translate-y-1"
                  >
                    자동 정렬
                  </button>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <div className={`text-[10px] font-bold uppercase transition-colors ${Math.abs(docPosition.x) < 15 && Math.abs(docPosition.y) < 15 ? 'text-green-600' : 'text-gray-400'}`}>
                  {hasDocument ? (Math.abs(docPosition.x) < 15 && Math.abs(docPosition.y) < 15 ? '정렬됨' : '정렬 필요') : '원고 없음'}
                </div>
                <div className={`w-3 h-3 rounded-full ${hasDocument ? (Math.abs(docPosition.x) < 15 && Math.abs(docPosition.y) < 15 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-amber-400') : 'bg-gray-300'}`} />
              </div>
            </div>
          </div>

          {/* Paper Output Tray */}
          <div className="relative h-48 bg-[#C4C4C4] rounded-xl border-b-8 border-gray-500 p-4 flex items-end justify-center overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-b from-black/10 to-transparent" />
             <div className="text-[10px] absolute top-2 font-mono text-gray-500 uppercase tracking-tighter">출력물 트레이</div>
             
             {/* Animating Output Papers */}
             <div className="relative w-1/2 h-full flex flex-col-reverse items-center">
                {/* Visual stack indicator */}
                {history.length > 0 && (
                   <div className="relative w-full h-4 z-0">
                     <div className="absolute bottom-0 w-full h-1 bg-white border border-gray-300 transform rotate-[1deg]" />
                     <div className="absolute bottom-0.5 w-full h-1 bg-white border border-gray-300 transform -rotate-[0.5deg]" />
                   </div>
                )}
                
                {/* Current printing paper animation */}
                <AnimatePresence>
                  {isPrinting && (
                    <motion.div 
                      key={`paper-${currentCopyIndex}`}
                      initial={{ y: -150, opacity: 0, rotate: -5 }}
                      animate={{ y: 0, opacity: 1, rotate: Math.random() * 2 - 1 }}
                      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                      className="absolute bottom-2 w-full h-[90%] bg-white border border-gray-400 shadow-md p-1 z-10"
                    >
                      <div className="w-full h-full bg-gray-50 flex flex-col gap-1 p-2 opacity-30">
                        <div className="h-1 bg-gray-300 w-full" />
                        <div className="h-1 bg-gray-300 w-3/4" />
                        <div className="h-8 bg-gray-200 w-full mt-2" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
             </div>
          </div>
        </div>

        {/* Right Side: Control Panel */}
        <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-6">
          {/* Main Control Panel (Digital Display) */}
          <div className="bg-[#151619] rounded-[24px] p-6 shadow-2xl border-4 border-[#2D2E32] flex flex-col gap-6">
            <div className="h-64 bg-[#E0F2F1] rounded-lg p-4 flex flex-col border-4 border-[#0F1012] overflow-hidden">
              {/* Display Status Bar */}
              <div className="flex justify-between items-center pb-2 border-b border-black/10 mb-4">
                <span className="text-[10px] font-bold text-gray-600 uppercase flex items-center gap-1">
                  <Printer className="w-3 h-3" /> 복사 준비 완료
                </span>
                <span className="text-[10px] font-bold text-gray-600 uppercase">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
              </div>

              {/* Display Content */}
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-4xl font-mono text-gray-800 tracking-tighter">
                    {isScanning ? 'SCN' : isPrinting ? `${Math.round(progress)}%` : settings.count.toString().padStart(2, '0')}
                  </div>
                  <div className="text-xs text-gray-500 font-bold uppercase text-right leading-none">
                    복사 매수<br/><span className="text-xl font-black text-gray-800">{settings.count}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-white/50 p-2 rounded flex flex-col border border-black/5">
                    <span className="text-[8px] uppercase font-bold text-gray-500">컬러 모드</span>
                    <span className="text-xs font-bold text-gray-800">{settings.color === 'B&W' ? '흑백' : '컬러'}</span>
                  </div>
                  <div className="bg-white/50 p-2 rounded flex flex-col border border-black/5">
                    <span className="text-[8px] uppercase font-bold text-gray-500">용지 크기</span>
                    <span className="text-xs font-bold text-gray-800">{settings.paperSize}</span>
                  </div>
                  <div className="bg-white/50 p-2 rounded flex flex-col border border-black/5">
                    <span className="text-[8px] uppercase font-bold text-gray-500">양면 인쇄</span>
                    <span className="text-xs font-bold text-gray-800">{settings.duplex === 'Simplex' ? '단면' : '양면'}</span>
                  </div>
                  <div className="bg-white/50 p-2 rounded flex flex-col border border-black/5">
                    <span className="text-[8px] uppercase font-bold text-gray-500">배율</span>
                    <span className="text-xs font-bold text-gray-800">{settings.zoom}%</span>
                  </div>
                </div>
              </div>

              {/* Animated Progress Bar */}
              {(isScanning || isPrinting) && (
                <div className="mt-4 pt-4 border-t border-black/5">
                  <div className="w-full h-1 bg-gray-300 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-cyan-600"
                      initial={{ width: 0 }}
                      animate={{ width: isScanning ? '100%' : `${progress}%` }}
                      transition={isScanning ? { duration: 2.5, ease: "linear" } : { duration: 0.2 }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Interaction Buttons (Physical style) */}
            <div className="grid grid-cols-4 gap-4">
              <button 
                onClick={() => setSettings(s => ({ ...s, count: Math.max(1, s.count - 1)}))}
                className="h-12 bg-[#2D2E32] rounded-lg text-white border-b-4 border-black hover:bg-[#3D3E42] active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center font-bold"
              >
                -
              </button>
              <button 
                onClick={() => setSettings(s => ({ ...s, count: Math.min(99, s.count + 1)}))}
                className="h-12 bg-[#2D2E32] rounded-lg text-white border-b-4 border-black hover:bg-[#3D3E42] active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center font-bold"
              >
                +
              </button>
              <button 
                onClick={resetSettings}
                className="h-12 bg-amber-600 rounded-lg text-white border-b-4 border-amber-900 hover:bg-amber-500 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase"
              >
                <RotateCcw className="w-4 h-4" /> 초기화
              </button>
              <button 
                className="h-12 bg-red-600 rounded-lg text-white border-b-4 border-red-900 hover:bg-red-500 active:border-b-0 active:translate-y-1 transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase"
              >
                <XSquare className="w-4 h-4" /> 정지
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
               <button 
                onClick={startJob}
                disabled={isScanning || isPrinting}
                className={`h-20 rounded-[20px] shadow-lg flex items-center justify-center gap-4 transition-all border-b-8 active:border-b-0 active:translate-y-2 
                  ${isScanning || isPrinting ? 'bg-gray-700 border-gray-900 cursor-not-allowed opacity-50' : 'bg-green-600 border-green-800 hover:bg-green-500'}`}
               >
                 <Play className="w-8 h-8 text-white fill-current" />
                 <span className="text-2xl font-black text-white italic tracking-tighter uppercase">복사 시작</span>
               </button>
            </div>
          </div>

          {/* Settings Panels */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#DFDFDF] p-4 rounded-xl space-y-4 border border-gray-300 shadow-inner">
               <div className="flex items-center gap-2 mb-2 text-gray-500">
                 <Palette className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">색상 설정</span>
               </div>
               <div className="flex gap-1">
                 {(['B&W', 'Color'] as ColorMode[]).map((mode) => (
                   <button 
                    key={mode}
                    onClick={() => setSettings(s => ({ ...s, color: mode }))}
                    className={`flex-1 py-2 text-xs font-bold rounded shadow-sm transition-all ${settings.color === mode ? 'bg-[#151619] text-white' : 'bg-white text-gray-400'}`}
                   >
                     {mode === 'B&W' ? '흑백' : '컬러'}
                   </button>
                 ))}
               </div>
            </div>

            <div className="bg-[#DFDFDF] p-4 rounded-xl space-y-4 border border-gray-300 shadow-inner">
               <div className="flex items-center gap-2 mb-2 text-gray-500">
                 <FileSearch className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">용지 설정</span>
               </div>
               <select 
                value={settings.paperSize}
                onChange={(e) => setSettings(s => ({ ...s, paperSize: e.target.value as PaperSize }))}
                className="w-full py-2 bg-white text-xs font-bold rounded shadow-sm outline-none px-2 border-none"
               >
                 <option value="A4">A4 (표준)</option>
                 <option value="A3">A3 (대형)</option>
                 <option value="Letter">레터</option>
               </select>
            </div>

            <div className="bg-[#DFDFDF] p-4 rounded-xl space-y-2 border border-gray-300 col-span-2 shadow-inner">
               <div className="flex items-center gap-2 text-gray-500 mb-2">
                 <Layout className="w-4 h-4" />
                 <span className="text-[10px] font-bold uppercase tracking-widest">레이아웃 및 고급 설정</span>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">양면 설정</label>
                    <div className="flex gap-1">
                      {(['Simplex', 'Duplex'] as DuplexMode[]).map((mode) => (
                        <button 
                          key={mode}
                          onClick={() => setSettings(s => ({ ...s, duplex: mode }))}
                          className={`flex-1 py-2 text-[10px] font-bold rounded transition-all border ${settings.duplex === mode ? 'bg-[#151619] text-white border-[#151619]' : 'bg-white text-gray-500 border-gray-300'}`}
                        >
                          {mode === 'Simplex' ? '단면' : '양면'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase">배율: {settings.zoom}%</label>
                    <input 
                      type="range" 
                      min="25" 
                      max="400" 
                      value={settings.zoom}
                      onChange={(e) => setSettings(s => ({ ...s, zoom: parseInt(e.target.value)}))}
                      className="w-full accent-[#151619] h-2 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* History Slide-over */}
      <AnimatePresence>
        {showHistory && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            <div className="p-6 bg-[#151619] text-white flex justify-between items-center">
              <h2 className="text-xl font-bold flex items-center gap-2 italic tracking-tighter">
                <History className="w-5 h-5" /> 작업 기록
              </h2>
              <button 
                onClick={() => setShowHistory(false)}
                className="p-1 hover:bg-white/10 rounded transition-colors"
                id="close-history"
              >
                <XSquare className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-300 italic">
                   <FileText className="w-16 h-16 mb-2 opacity-20" />
                   <p>처리된 작업이 없습니다</p>
                </div>
              ) : (
                history.map((job) => (
                  <div key={job.id} className="p-4 bg-white border border-gray-200 rounded-xl relative overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="absolute top-0 right-0 bg-green-500 text-white text-[8px] px-2 py-0.5 rounded-bl-lg font-bold">완료</div>
                    <div className="flex gap-4 items-center">
                       <div className="w-10 h-10 bg-gray-50 rounded shadow-inner flex items-center justify-center text-gray-400 border border-gray-100">
                         <FileText className="w-5 h-5" />
                       </div>
                       <div>
                         <div className="text-xs font-bold text-gray-800 italic uppercase tracking-tighter">작업 번호: {job.id}</div>
                         <div className="text-[10px] text-gray-400 font-mono">{job.timestamp.toLocaleTimeString()} - {job.timestamp.toLocaleDateString()}</div>
                       </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] font-bold text-gray-500 uppercase border-t border-gray-100 pt-2">
                       <span className="flex justify-between">수량: <span className="text-gray-800">{job.settings.count}</span></span>
                       <span className="flex justify-between">색상: <span className="text-gray-800">{job.settings.color === 'B&W' ? '흑백' : '컬러'}</span></span>
                       <span className="flex justify-between">규격: <span className="text-gray-800">{job.settings.paperSize}</span></span>
                       <span className="flex justify-between">양면: <span className="text-gray-800">{job.settings.duplex === 'Simplex' ? '단면' : '양면'}</span></span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-4 bg-white border-t border-gray-100 italic text-[10px] text-gray-400 text-center">
              전체 저장된 작업: {history.length}건
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="max-w-6xl mx-auto mt-12 pb-8 flex flex-col md:flex-row justify-between items-center text-gray-400 text-[10px] font-bold tracking-widest uppercase gap-4 border-t border-gray-300 pt-8">
        <div className="flex gap-8">
          <a href="#" className="hover:text-amber-600 transition-colors">디지털 매뉴얼</a>
          <a href="#" className="hover:text-amber-600 transition-colors">소모품 정보</a>
          <a href="#" className="hover:text-amber-600 transition-colors">고객 센터</a>
        </div>
        <div className="text-right">
           카피마스터 시스템 • VER 3.0.4 • 세션 정상
        </div>
      </footer>
    </div>
  );
}
