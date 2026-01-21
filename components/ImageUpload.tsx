import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ImageUploadProps {
  label: string;
  onImageChange: (base64: string, mimeType: string) => void;
  currentImageBase64: string | null;
  isLoading: boolean;
}

const ImageUpload: React.FC<ImageUploadProps> = ({
  label,
  onImageChange,
  currentImageBase64,
  isLoading,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageBase64);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewUrl(base64String);
        onImageChange(base64String, file.type);
      };
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
      onImageChange('', ''); // Clear image
    }
  };

  return (
    <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg shadow-inner border border-gray-200">
      <label className="text-sm font-medium text-gray-700 mb-2">{label}</label>
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-500
                   file:mr-4 file:py-2 file:px-4
                   file:rounded-full file:border-0
                   file:text-sm file:font-semibold
                   file:bg-red-50 file:text-red-700
                   hover:file:bg-red-100 mb-4 cursor-pointer"
      />
      {isLoading && <LoadingSpinner />}
      {previewUrl && !isLoading && (
        <div className="mt-2 w-24 h-24 sm:w-32 sm:h-32 bg-gray-200 flex items-center justify-center rounded-lg overflow-hidden border border-gray-300">
          <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" />
        </div>
      )}
    </div>
  );
};

export default ImageUpload;