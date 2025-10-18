
import React, { useCallback } from 'react';
import { UploadIcon, TrashIcon } from './Icons';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  imagePreview: string | null | undefined;
  onReset: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, imagePreview, onReset }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
      onImageUpload(file);
    } else {
      alert('Пожалуйста, выберите файл в формате JPG, PNG или WEBP.');
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && (file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp')) {
      onImageUpload(file);
    } else {
      alert('Пожалуйста, выберите файл в формате JPG, PNG или WEBP.');
    }
  }, [onImageUpload]);
  
  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  if (imagePreview) {
    return (
      <div className="w-full h-full group relative">
        <img src={imagePreview} alt="Предпросмотр" className="w-full h-auto object-contain rounded-lg max-h-[400px]" />
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 rounded-lg flex items-center justify-center">
            <button 
                onClick={onReset}
                className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-red-600 text-white rounded-full p-3 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400"
            >
                <TrashIcon className="w-6 h-6" />
            </button>
        </div>
      </div>
    );
  }

  return (
    <label 
        htmlFor="file-upload" 
        className="flex flex-col items-center justify-center w-full h-full border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
    >
      <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4">
        <UploadIcon className="w-10 h-10 mb-3 text-slate-400" />
        <p className="mb-2 text-sm text-slate-500 text-center"><span className="font-semibold">Нажмите для загрузки</span> или перетащите файл</p>
        <p className="text-xs text-slate-500 text-center">PNG, JPG или WEBP (макс. 10MB)</p>
      </div>
      <input id="file-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp"/>
    </label>
  );
};

export default ImageUploader;
