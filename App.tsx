import React, { useState, useCallback, useEffect } from 'react';
import { analyzeImageWithGemini } from './services/geminiService';
import type { AnalysisResponse } from './types';
import FileUploader from './components/FileUploader';
import AnalysisResult from './components/AnalysisResult';
import Loader from './components/Loader';
import { LogoIcon, GithubIcon, InfoIcon } from './components/Icons';

// pdfjs typings are not available, declare it globally
declare const pdfjsLib: any;

const App: React.FC = () => {
  const [image, setImage] = useState<{ file: File; preview: string; fileType: string; } | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Setup pdf.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js`;
  }, []);

  const convertPdfFirstPageToImage = async (file: File): Promise<string> => {
    const uri = URL.createObjectURL(file);
    const pdf = await pdfjsLib.getDocument(uri).promise;
    const page = await pdf.getPage(1); // Get the first page
    const viewport = page.getViewport({ scale: 1.5 });
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    if (!context) {
      throw new Error('Could not get canvas context');
    }

    await page.render({ canvasContext: context, viewport: viewport }).promise;
    
    return canvas.toDataURL('image/jpeg');
  };

  const handleFileChange = async (file: File) => {
    setAnalysis(null);
    setError(null);
    setIsLoading(true);

    try {
      if (file.type === 'application/pdf') {
        const preview = await convertPdfFirstPageToImage(file);
        setImage({ file, preview, fileType: 'image/jpeg' });
      } else {
        const preview = URL.createObjectURL(file);
        setImage({ file, preview, fileType: file.type });
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Не удалось обработать PDF файл.');
      setImage(null);
    } finally {
      setIsLoading(false);
    }
  };


  const handleAnalyze = useCallback(async () => {
    if (!image) return;

    setIsLoading(true);
    setAnalysis(null);
    setError(null);

    try {
        const base64data = image.preview.split(',')[1];
        if (base64data) {
          const result = await analyzeImageWithGemini(base64data, image.fileType);
          setAnalysis(result);
        } else {
          throw new Error('Не удалось прочитать файл изображения.');
        }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Произошла неизвестная ошибка. Попробуйте снова.');
    } finally {
        setIsLoading(false);
    }
  }, [image]);
  
  const handleReset = () => {
    if (image && image.preview.startsWith('blob:')) {
      URL.revokeObjectURL(image.preview);
    }
    setImage(null);
    setAnalysis(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <LogoIcon className="h-8 w-8 text-blue-600" />
            <h1 className="text-xl font-bold text-slate-800">ТАЛАН. Проверка рекламы</h1>
          </div>
          <a
            href="https://github.com/google/gemini-api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-500 hover:text-slate-800 transition-colors"
          >
            <GithubIcon className="h-6 w-6" />
          </a>
        </nav>
      </header>

      <main className="container mx-auto p-6 md:p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-2">
            Проверьте вашу рекламу на соответствие закону
          </h2>
          <p className="text-lg text-slate-600 max-w-3xl mx-auto">
            Загрузите изображение или PDF-файл, и наш AI-ассистент на базе Gemini проанализирует его на предмет потенциальных нарушений законодательства РФ о рекламе.
          </p>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-lg max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col">
            <h3 className="text-xl font-bold text-slate-800 mb-4">1. Загрузите файл</h3>
            <FileUploader onFileSelect={handleFileChange} filePreview={image?.preview} onReset={handleReset} />
             {image && (
              <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="mt-6 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 transition-all duration-300 ease-in-out disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Анализ...
                  </>
                ) : (
                  'Проверить файл'
                )}
              </button>
            )}
          </div>

          <div className="flex flex-col">
            <h3 className="text-xl font-bold text-slate-800 mb-4">2. Результаты анализа</h3>
            <div className="bg-slate-100 rounded-lg p-6 min-h-[300px] flex flex-col justify-center items-center h-full">
              {isLoading && <Loader />}
              {error && <div className="text-red-600 text-center"><h4 className="font-bold">Ошибка</h4><p>{error}</p></div>}
              {analysis && <AnalysisResult result={analysis} />}
              {!isLoading && !error && !analysis && (
                <div className="text-center text-slate-500">
                  <p>Здесь появятся результаты анализа вашего рекламного материала.</p>
                  <p className="text-xs mt-2">Для PDF-файлов анализируется только первая страница.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="text-center mt-12 text-sm text-slate-500 space-y-4">
          <p>
            <strong>Дисклеймер:</strong> Этот инструмент использует AI и предназначен для предварительной оценки. 
            Результаты не являются юридической консультацией. Для получения точной правовой оценки обратитесь к юристу.
          </p>
          <div className="flex items-center justify-center space-x-2">
            <InfoIcon className="w-4 h-4" />
            <span>
              Использование этого инструмента регулируется стандартными квотами и ограничениями Gemini API.
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;