'use client';

import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateImageDescription } from '@/ai/flows/generate-image-description';
import type { Image } from '@/types';

interface ImageUploaderProps {
  onImageUploaded: (image: Image) => void;
}

export function ImageUploader({ onImageUploaded }: ImageUploaderProps) {
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        toast({
            title: "Invalid File Type",
            description: "Please upload an image file.",
            variant: "destructive",
        });
        return;
    }

    setIsLoading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      try {
        const photoDataUri = reader.result as string;
        
        const { description, shouldAddDescription } = await generateImageDescription({ photoDataUri });

        const newImage: Image = {
          id: crypto.randomUUID(),
          src: photoDataUri,
          description: shouldAddDescription ? description : undefined,
        };

        onImageUploaded(newImage);
        toast({
            title: "Image Uploaded!",
            description: shouldAddDescription ? "An AI description was added." : "Your image is now in the gallery.",
        });

      } catch (error) {
        console.error('Error generating description:', error);
        toast({
          title: 'AI Error',
          description: 'Could not generate a description for the image.',
          variant: 'destructive',
        });
        // Still upload image even if AI fails
        const newImage: Image = {
            id: crypto.randomUUID(),
            src: reader.result as string,
        };
        onImageUploaded(newImage);
      } finally {
        setIsLoading(false);
        // Reset file input
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
      }
    };
    reader.onerror = () => {
      console.error('Error reading file');
      toast({
        title: 'File Error',
        description: 'There was an error reading your file.',
        variant: 'destructive',
      });
      setIsLoading(false);
    };
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4">
       <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/*"
        disabled={isLoading}
      />
      <Button onClick={handleButtonClick} disabled={isLoading} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-lg py-7 px-8 rounded-full shadow-lg transition-transform transform hover:scale-105">
        {isLoading ? (
          <Loader2 className="mr-2 h-6 w-6 animate-spin" />
        ) : (
          <Upload className="mr-2 h-6 w-6" />
        )}
        {isLoading ? 'Analyzing...' : 'Upload Image'}
      </Button>
    </div>
  );
}
