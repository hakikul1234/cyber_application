'use client';

import React, { useRef, useState, useEffect } from 'react';
import { Upload, LoaderCircle, AlertTriangle, WandSparkles, Video, Camera, StopCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Violation } from '@/lib/types';
import { handleVideoUpload } from '@/app/actions';
import { ViolationsTable } from './violations-table';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { SpeedLimits } from './speed-limits';

export function DashboardClient() {
  const [violations, setViolations] = useState<Violation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speedLimits, setSpeedLimits] = useState<Record<string, number>>({
    Car: 80,
    Truck: 60,
    Motorcycle: 90,
    Bus: 70,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [isRecordingDialogOpen, setIsRecordingDialogOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (isRecordingDialogOpen) {
      const getCameraPermission = async () => {
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
             throw new Error('Camera not supported on this device.');
          }
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
  
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this feature.',
          });
        }
      };
      getCameraPermission();
    } else {
        // Stop camera stream when dialog is closed
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
            videoRef.current.srcObject = null;
        }
    }
  }, [isRecordingDialogOpen, toast]);

  const processVideo = async (videoDataUri: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await handleVideoUpload(videoDataUri, speedLimits);
      
      if (result.error) {
        throw new Error(result.error);
      }
      
      if (result.violations && result.violations.length > 0) {
        const newViolationsWithIds = result.violations.map(v => ({...v, id: crypto.randomUUID()}));
        setViolations(prev => [...newViolationsWithIds, ...prev]);
        toast({
          title: 'Processing Complete',
          description: `${result.violations.length} new violation(s) detected.`,
        });
      } else {
        toast({
          title: 'Processing Complete',
          description: 'No speed violations were detected in the video.',
        });
      }
    } catch (e: any) {
      const errorMessage = e.message || 'An unknown error occurred during video processing.';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Processing Failed',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const videoDataUri = reader.result as string;
      await processVideo(videoDataUri);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.onerror = () => {
      const errorMessage = 'Failed to read the video file.';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'File Error',
        description: errorMessage,
      });
    };
  };

  const startRecording = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      recordedChunksRef.current = [];
      const stream = videoRef.current.srcObject as MediaStream;
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64data = reader.result as string;
          processVideo(base64data);
        };
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsRecordingDialogOpen(false);
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline tracking-tight">Violation Events</h1>
          <p className="text-muted-foreground">Review detected traffic violations and take action.</p>
        </div>
        <div className="flex items-end gap-2">
          <Button onClick={triggerFileSelect} disabled={isLoading} className="font-bold neon-glow">
            {isLoading ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <Upload />
            )}
            <span>{isLoading ? 'Processing...' : 'Upload Video'}</span>
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="video/*"
            disabled={isLoading}
          />
          <Dialog open={isRecordingDialogOpen} onOpenChange={setIsRecordingDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="font-bold">
                <Video />
                <span>Record Live</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 font-headline">
                  <Camera /> Live Recording
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="relative aspect-video w-full bg-black rounded-md overflow-hidden">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    {isRecording && <div className="absolute top-4 left-4 h-4 w-4 rounded-full bg-red-500 animate-pulse"></div>}
                </div>
                {hasCameraPermission === false && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                      Please allow camera access in your browser settings to use this feature.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Cancel
                  </Button>
                </DialogClose>
                {!isRecording ? (
                  <Button
                    onClick={startRecording}
                    disabled={!hasCameraPermission || isLoading}
                    className="bg-green-600 hover:bg-green-700 neon-glow"
                  >
                    <Camera className="mr-2 h-4 w-4" />
                    Start Recording
                  </Button>
                ) : (
                  <Button
                    onClick={stopRecording}
                    disabled={isLoading}
                    className="bg-red-600 hover:bg-red-700 neon-glow-accent"
                  >
                    {isLoading ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <StopCircle className="mr-2 h-4 w-4" />
                    )}
                    {isLoading ? 'Processing...' : 'Stop & Process'}
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <SpeedLimits 
        speedLimits={speedLimits} 
        setSpeedLimits={setSpeedLimits} 
        isDisabled={isLoading} 
      />

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
          <AlertTriangle className="h-6 w-6" />
          <div>
            <h4 className="font-bold">Processing Error</h4>
            <p className="text-sm">{error}</p>
          </div>
        </div>
      )}

      <Card className="glass-pane rounded-xl">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <WandSparkles className="text-accent" />
            Detected Violations
          </CardTitle>
          <CardDescription>
            The table below lists all automatically detected speed violations from the processed videos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ViolationsTable violations={violations} speedLimits={speedLimits} />
        </CardContent>
      </Card>
    </div>
  );
}
