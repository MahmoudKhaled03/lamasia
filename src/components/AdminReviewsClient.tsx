'use client';

import React, { useState, useEffect, useRef } from 'react';

const AdminReviewsClient: React.FC = () => {
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchImages = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/reviews');
      const data = await res.json();
      if (res.ok) setImages(data.images);
      else throw new Error(data.error);
    } catch (err: any) {
      setError(err.message || 'Failed to load reviews');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { fetchImages(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const formData = new FormData();
    Array.from(files).forEach(f => formData.append('files', f));
    try {
      setIsLoading(true);
      const res = await fetch('/api/reviews', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok && data.images) {
        setImages(prev => [...data.images, ...prev]);
        // Track upload event in Clarity
        if (typeof (window as any).clarity === 'function') {
          (window as any).clarity('track', 'ReviewUpload', { count: data.images.length });
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (img: string) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/reviews', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: img }) });
      const data = await res.json();
      if (res.ok) {
        setImages(prev => prev.filter(i => i !== img));
        // Track delete event in Clarity
        if (typeof (window as any).clarity === 'function') {
          (window as any).clarity('track', 'ReviewDelete', { filename: img });
        }
      }
      else throw new Error(data.error);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Review Management</h2>
      {error && <p className="text-red-500">{error}</p>}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {isLoading && <p>Loading...</p>}
        {!isLoading && images.map((img, i) => (
          <div key={i} className="relative">
            <img src={img} alt={`Review ${i+1}`} className="w-full h-32 object-contain rounded" />
            <button onClick={() => handleDelete(img)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center">×</button>
          </div>
        ))}
      </div>
      <div>
        <label className="block font-medium mb-1">Upload Review Images</label>
        <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleUpload} disabled={isLoading} className="block w-full file:p-2 file:border-0 file:bg-navy file:text-white file:rounded" />
      </div>
    </div>
  );
};

export default AdminReviewsClient; 