import React, { useState, useRef } from 'react';
import Image from 'next/image';
import imageCompression from 'browser-image-compression';

interface ImageUploaderProps {
  existingImages: string[];
  onImagesChange: (images: string[]) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ existingImages, onImagesChange }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setError(null);

    // Compress images larger than 5MB
    const imageFiles = Array.from(files);
    const compressedFiles = await Promise.all(
      imageFiles.map(async (file) => {
        if (file.size / 1024 / 1024 > 5) {
          try {
            const options = { maxSizeMB: 5, maxWidthOrHeight: 1920, useWebWorker: true };
            return await imageCompression(file, options);
          } catch (compressionError) {
            console.error('Image compression error:', compressionError);
            return file;
          }
        }
        return file;
      })
    );
    const formData = new FormData();
    compressedFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to upload images');
      }

      // Add new images to existing ones
      onImagesChange([...existingImages, ...result.images]);
      
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload images');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = [...existingImages];
    updatedImages.splice(index, 1);
    onImagesChange(updatedImages);
  };

  // Add image URL resolution helper
  const getImageUrl = (src?: string) => {
    // If src is undefined or null, return a default fallback image
    if (!src) {
      return '/images/placeholder.jpg'; // Fallback image path
    }
    
    // If the image is an absolute URL or starts with a slash (from our uploads), return as is
    if (src.startsWith('http') || src.startsWith('/')) {
      return src;
    }
    // Otherwise, assume it's a relative path and prepend with /
    return `/${src}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {existingImages.map((imageUrl, index) => (
          <div key={`${imageUrl}-${index}`} className="relative group">
            <div className="w-24 h-24 relative rounded overflow-hidden border border-gray-200">
              <Image
                src={getImageUrl(imageUrl)}
                alt={`Product image ${index + 1}`}
                fill
                className="object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => handleRemoveImage(index)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        ))}

        {existingImages.length === 0 && (
          <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded flex items-center justify-center text-gray-400">
            No images
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <label className="block font-medium">Upload Images</label>
          {isUploading && (
            <span className="text-sm text-blue-600">Uploading...</span>
          )}
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={isUploading}
          className="block w-full border border-gray-300 rounded px-3 py-2 file:mr-4 file:py-2 file:px-4
          file:rounded-md file:border-0 file:bg-navy file:text-white
          hover:file:bg-navy/90 file:cursor-pointer"
        />
        
        {error && (
          <p className="text-red-500 text-sm">{error}</p>
        )}
        
        <p className="text-sm text-gray-500">
          Supported formats: JPG, PNG, GIF. Images larger than 5MB will be automatically compressed.
        </p>
      </div>
    </div>
  );
};

export default ImageUploader; 