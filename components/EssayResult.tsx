import React, { useState, useEffect } from 'react';
import { Copy, Check, RefreshCw, ListChecks, Type, Maximize2, X } from 'lucide-react';
import { EssaySection } from '../types';

interface EssayResultProps {
  sections: EssaySection[];
  onReset: () => void;
}

export const EssayResult: React.FC<EssayResultProps> = ({ sections, onReset }) => {
  const [copied, setCopied] = useState(false);
  const [isFullView, setIsFullView] = useState(false);

  // Helper to strip Markdown formatting like **bold** that models sometimes leak
  const cleanContent = (text: string) => {
    if (!text) return "";
    return text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1');
  };

  const fullText = sections.map(s => `${s.heading.toUpperCase()}\n\n${cleanContent(s.content)}`).join('\n\n');

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isFullView) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isFullView]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const renderParagraphs = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((paragraph, pIdx) => {
      const cleanPara = cleanContent(paragraph).trim();
      if (!cleanPara) return null;
      return (
        <p key={pIdx} className="mb-4 text-gray-800 dark:text-gray-300 leading-relaxed">
          {cleanPara}
        </p>
      );
    });
  };

  if (!sections || sections.length === 0) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700">
        <p className="text-gray-500">Không có nội dung hiển thị.</p>
        <button onClick={onReset} className="mt-4 text-primary-600 font-medium">Thử lại</button>
      </div>
    );
  }

  return (
    <>
      <div className="animate-fade-in-up flex flex-col lg:flex-row gap-6 h-full relative">
        {/* Task Sidebar / Outline Check */}
        <div className="lg:w-1/3 shrink-0 min-w-0">
          <div className="sticky top-24 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div className="p-4 bg-gradient-to-r from-indigo-500 to-primary-600 text-white flex items-center gap-2">
              <ListChecks size={20} />
              <h3 className="font-bold text-lg">Dàn Ý & Tiến Độ</h3>
            </div>
            <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {sections.map((section, idx) => (
                <div key={idx} className="flex gap-3 group">
                  <div className="mt-1 shrink-0 w-6 h-6 rounded-full bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 flex items-center justify-center shadow-sm">
                    <Check size={14} strokeWidth={3} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors truncate">
                      {section.heading}
                    </p>
                    <div className="h-1 w-full bg-gray-100 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                      <div className="h-full bg-green-500 w-full rounded-full"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 text-xs text-center text-gray-500 font-medium">
              Đã hoàn thành {sections.length}/{sections.length} phần của dàn ý
            </div>
          </div>
        </div>

        {/* Main Content Preview */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4 bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <Type className="text-primary-500" size={20} />
              <h3 className="font-bold text-gray-800 dark:text-gray-200">
                Bản xem trước (Preview)
              </h3>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onReset}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg 
                  transition-colors duration-200 
                  text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-700"
              >
                <RefreshCw size={16} />
                <span className="hidden sm:inline">Tạo mới</span>
              </button>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-lg 
                  transition-colors duration-200 border
                  ${copied 
                    ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' 
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 dark:bg-slate-800 dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700'
                  }`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span className="hidden sm:inline">{copied ? 'Đã sao chép' : 'Sao chép'}</span>
              </button>
            </div>
          </div>

          <div className="relative rounded-2xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden group">
            {/* Content Container with Max Height */}
            <div className="p-8 md:p-12 max-h-[600px] overflow-hidden relative">
              <article className="prose prose-lg prose-slate dark:prose-invert max-w-none font-serif leading-loose text-justify break-words">
                {sections.map((section, idx) => (
                  <div key={idx} className="mb-6 last:mb-0">
                    <h3 className="text-xl font-bold text-primary-700 dark:text-primary-400 mb-2 block capitalize">
                      {section.heading}
                    </h3>
                    {renderParagraphs(section.content)}
                  </div>
                ))}
              </article>
              
              {/* Gradient Fade Overlay - Reduced height to prevent hiding short content */}
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/60 to-transparent dark:from-slate-800 dark:via-slate-800/60 pointer-events-none"></div>
            </div>

            {/* Read Full Button - Absolute Positioned */}
            <div className="absolute bottom-8 inset-x-0 flex justify-center z-10">
              <button 
                onClick={() => setIsFullView(true)}
                className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-primary-500/30 transform transition-all duration-300 hover:scale-105 hover:-translate-y-1"
              >
                <Maximize2 size={20} />
                Xem toàn bộ bài văn (Full Screen)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Modal */}
      {isFullView && (
        <div className="fixed inset-0 z-[100] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 animate-fade-in-up">
          <div className="bg-white dark:bg-slate-900 w-full max-w-5xl h-full md:h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-slate-700">
            {/* Modal Header */}
            <div className="p-4 md:px-6 md:py-4 border-b border-gray-200 dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-800/50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 dark:bg-primary-900/50 rounded-lg text-primary-600 dark:text-primary-400">
                  <Type size={20} />
                </div>
                <div>
                  <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">Bài Văn Hoàn Chỉnh</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Chế độ đọc toàn màn hình</p>
                </div>
              </div>
              <div className="flex gap-2">
                 <button
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg 
                    text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-700 transition-colors"
                  title="Sao chép toàn bộ"
                >
                  {copied ? <Check size={18} className="text-green-500" /> : <Copy size={18} />}
                  <span className="hidden sm:inline">{copied ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
                <button 
                  onClick={() => setIsFullView(false)}
                  className="p-2 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 text-gray-500 rounded-lg transition-colors"
                  title="Đóng"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-12 bg-white dark:bg-slate-900">
              <article className="prose prose-lg md:prose-xl prose-slate dark:prose-invert max-w-4xl mx-auto font-serif leading-loose text-justify break-words">
                {sections.map((section, idx) => (
                  <div key={idx} className="mb-10 last:mb-0">
                    <h3 className="text-2xl font-bold text-primary-700 dark:text-primary-400 mb-4 pb-2 border-b border-gray-100 dark:border-slate-800 block capitalize">
                      {section.heading}
                    </h3>
                    {renderParagraphs(section.content)}
                  </div>
                ))}
                
                {/* End Marker */}
                <div className="mt-12 pt-8 border-t border-gray-200 dark:border-slate-800 text-center">
                  <span className="inline-block w-2 h-2 rounded-full bg-primary-500 mx-1"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-primary-500 mx-1"></span>
                  <span className="inline-block w-2 h-2 rounded-full bg-primary-500 mx-1"></span>
                </div>
              </article>
            </div>
            
            {/* Modal Footer (Optional, mostly for mobile close) */}
             <div className="md:hidden p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex justify-center shrink-0">
                <button 
                  onClick={() => setIsFullView(false)}
                  className="w-full py-3 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-xl font-medium shadow-sm active:scale-95 transition-transform"
                >
                  Đóng bài viết
                </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};