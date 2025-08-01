'use client';

import { useState, useRef, type ChangeEvent } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { generateImageDescription } from '@/ai/flows/generate-image-description';
import { getDatabase, ref, push, serverTimestamp } from "firebase/database";
import { app } from '@/lib/firebase';
import type { Image } from '@/types';

export function ImageUploader() {
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const getSignature = async () => {
    const response = await fetch('/api/sign-image');
    if (!response.ok) {
        throw new Error('Failed to get signature');
    }
    return response.json();
  }

  const uploadToCloudinary = async (file: File, signature: string, timestamp: number): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('signature', signature);
    formData.append('timestamp', timestamp.toString());
    formData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY!);


    const response = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
       const errorData = await response.json();
       console.error("Cloudinary upload failed:", errorData);
       throw new Error(`Failed to upload image to Cloudinary: ${errorData.error.message}`);
    }

    const data = await response.json();
    return data.secure_url;
  };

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

    try {
      const { signature, timestamp } = await getSignature();
      const cloudinaryUrl = await uploadToCloudinary(file, signature, timestamp);
      
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        try {
          const photoDataUri = reader.result as string;
          const { description, shouldAddDescription } = await generateImageDescription({ photoDataUri });

          const db = getDatabase(app);
          const imagesRef = ref(db, 'images');
          
          const newImage: Omit<Image, 'id' | 'createdAt'> & { createdAt: any } = {
            src: cloudinaryUrl,
            description: shouldAddDescription ? description : undefined,
            createdAt: serverTimestamp()
          };

          await push(imagesRef, newImage);

          toast({
              title: "Image Uploaded!",
              description: shouldAddDescription ? "An AI description was added." : "Your image is now in the gallery.",
          });

        } catch (error) {
          console.error('Error during AI or Firebase operation:', error);
          toast({
            title: 'Error',
            description: 'Could not save image details.',
            variant: 'destructive',
          });
        } finally {
          setIsLoading(false);
          if(fileInputRef.current) {
              fileInputRef.current.value = "";
          }
        }
      };
      reader.onerror = () => {
        throw new Error("Error reading file");
      }

    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: 'Upload Error',
        description: error instanceof Error ? error.message : 'Could not upload the image.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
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
