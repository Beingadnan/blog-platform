"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Input } from "./input";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string;
  onChange: (value: string) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const [imageUrl, setImageUrl] = useState(value || "");

  const onDrop = useCallback((acceptedFiles: File[]) => {
    // For now, we'll just handle URLs. In a real app, you'd upload to a storage service
    const file = acceptedFiles[0];
    if (file) {
      // Create a preview URL
      const url = URL.createObjectURL(file);
      setImageUrl(url);
      onChange(url);
    }
  }, [onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    maxFiles: 1
  });

  return (
    <div className="space-y-4">
      <Input
        type="url"
        placeholder="Image URL"
        value={imageUrl}
        onChange={(e) => {
          setImageUrl(e.target.value);
          onChange(e.target.value);
        }}
      />
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
          isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/25",
          className
        )}
      >
        <input {...getInputProps()} />
        {imageUrl ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Preview"
              className="object-cover w-full h-full"
            />
          </div>
        ) : isDragActive ? (
          <p className="text-sm">Drop the image here ...</p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Drag & drop an image here, or click to select one
          </p>
        )}
      </div>
    </div>
  );
}
