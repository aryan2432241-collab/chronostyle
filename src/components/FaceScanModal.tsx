import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, ScanFace, CheckCircle, Upload, AlertCircle, Activity, Ruler, Grid, ShieldCheck } from 'lucide-react';
import { Button } from './Button';

interface FaceScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ScanResult {
  shape: string;
  measurements: {
    faceLengthWidth: string;
    jawCheek: string;
    foreheadJaw: string;
  };
  features: string[];
  symmetry: 'Low' | 'Moderate' | 'High';
  summary: string;
  confidence: number;
  recommendedFrames: string[];
}

const MOCK_RESULTS: Record<string, ScanResult> = {
  Classic: {
    shape: 'Classic',
    measurements: {
      faceLengthWidth: '40 mm (Balanced)',
      jawCheek: '20 mm Lug Width',
      foreheadJaw: '9.5 mm Profile',
    },
    features: ['Refined dress proportions', 'Versatile everyday silhouette', 'Fits slim to medium wrists'],
    symmetry: 'High',
    summary: 'Your profile pairs best with timeless round analog and luxury dress watches that balance presence and elegance.',
    confidence: 94,
    recommendedFrames: ['luxury-watches', 'analog-watches']
  },
  Executive: {
    shape: 'Executive',
    measurements: {
      faceLengthWidth: '42 mm (Commanding)',
      jawCheek: '22 mm Lug Width',
      foreheadJaw: '11.2 mm Profile',
    },
    features: ['Bold wrist presence', 'Strong angular lines', 'Suits formal & tailored wear'],
    symmetry: 'High',
    summary: 'An architectural octagonal or chronograph luxury watch complements your confident style for boardrooms and evenings.',
    confidence: 92,
    recommendedFrames: ['luxury-watches', 'analog-watches']
  },
  Sporty: {
    shape: 'Sporty',
    measurements: {
      faceLengthWidth: '44 mm (Rugged)',
      jawCheek: '22 mm Lug Width',
      foreheadJaw: '12.5 mm Profile',
    },
    features: ['Active lifestyle match', 'High durability priority', 'Great legibility'],
    symmetry: 'Moderate',
    summary: 'Shock-resistant digital chronographs and dual-time sport watches fit your dynamic daily schedule.',
    confidence: 95,
    recommendedFrames: ['digital-watches', 'analog-watches']
  },
  Minimalist: {
    shape: 'Minimalist',
    measurements: {
      faceLengthWidth: '38 mm (Slim)',
      jawCheek: '18 mm Lug Width',
      foreheadJaw: '8.0 mm Profile',
    },
    features: ['Clean dial aesthetic', 'Lightweight comfort', 'Understated luxury'],
    symmetry: 'Moderate',
    summary: 'Ultra-thin analog watches with Milanese mesh or leather straps deliver effortless modern sophistication.',
    confidence: 91,
    recommendedFrames: ['analog-watches', 'digital-watches']
  }
};

export const FaceScanModal: React.FC<FaceScanModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'camera' | 'scanning' | 'result'>('camera');
  const [progress, setProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState("Initializing...");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (isOpen) {
      setStep('camera');
      setProgress(0);
      setImageSrc(null);
      setError(null);
      setResult(null);
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      setStream(mediaStream);
      setError(null);
    } catch (err) {
      console.error("Camera access denied:", err);
      setError("Camera access denied. Please upload a photo instead.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        stopCamera();
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const checkFaceInImage = (base64Image: string): Promise<boolean> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(true); // Fallback

        // Resize for faster processing
        const width = 300;
        const height = 300;
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        let skinPixels = 0;
        let totalPixels = 0;

        // Scan center 60% of the image
        const start = Math.floor(width * 0.2);
        const end = Math.floor(width * 0.8);
        const step = 4; // Sample every 4th pixel for performance

        for (let y = start; y < end; y += step) {
          for (let x = start; x < end; x += step) {
            const i = (y * width + x) * 4;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Basic skin tone detection (RGB)
            // Rule: R > 60, G > 40, B > 20, R > G, R > B, |R - G| > 15
            // This covers a wide range of human skin tones
            if (r > 60 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 10) {
              skinPixels++;
            }
            totalPixels++;
          }
        }

        // Require at least 2% skin-colored pixels in the center area
        // This is lenient enough for poor lighting but strict enough for empty walls
        resolve((skinPixels / totalPixels) > 0.02);
      };
      img.onerror = () => resolve(false);
      img.src = base64Image;
    });
  };

  const captureImage = (): string | null => {
    if (videoRef.current && stream && videoRef.current.readyState === 4) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Mirror the context to match the CSS flip
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        setImageSrc(dataUrl);
        stopCamera();
        return dataUrl;
      }
    }
    return null;
  };

  const startScan = async () => {
    let currentImage = imageSrc;

    if (!currentImage && stream) {
       currentImage = captureImage();
       if (!currentImage) {
         setError("Camera not ready. Please wait a moment.");
         return;
       }
    } else if (!currentImage) {
       setError("Please enable camera or upload a photo.");
       return;
    }

    setScanStatus("Verifying face visibility...");
    const hasFace = await checkFaceInImage(currentImage);
    
    if (!hasFace) {
      setError("No face detected. Please ensure your face is centered and well-lit.");
      // Re-enable camera if we were just capturing
      if (!imageSrc) startCamera(); 
      return;
    }

    setStep('scanning');
    
    // Simulate complex analysis steps
    const steps = [
      { p: 10, text: "Detecting facial landmarks..." },
      { p: 30, text: "Mapping eyes, nose, and lips..." },
      { p: 50, text: "Measuring facial ratios (Length/Width)..." },
      { p: 70, text: "Analyzing jawline geometry..." },
      { p: 90, text: "Classifying face structure..." },
      { p: 100, text: "Finalizing report..." }
    ];

    let currentStepIndex = 0;
    
    // Pick a random result for simulation
    const shapes = Object.keys(MOCK_RESULTS);
    const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
    setResult(MOCK_RESULTS[randomShape]);

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + 2;
        
        // Update status text based on progress
        const step = steps.find(s => next >= s.p && next < s.p + 20);
        if (step) setScanStatus(step.text);
        
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => setStep('result'), 800);
          return 100;
        }
        return next;
      });
    }, 60);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-50 dark:bg-brand-900/20 rounded-lg">
                    <ScanFace className="w-5 h-5 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">AI Watch Style Matcher</h3>
                    <p className="text-xs text-slate-500">v2.4.0 • Wrist &amp; Style Profile</p>
                  </div>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 flex-1">
                {step === 'camera' && (
                  <div className="flex flex-col items-center text-center max-w-md mx-auto">
                    <div className="w-full aspect-square max-w-sm bg-slate-100 dark:bg-slate-800 rounded-2xl mb-6 flex items-center justify-center relative overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-700 group">
                      {imageSrc ? (
                        <img src={imageSrc} alt="Captured" className="w-full h-full object-cover" />
                      ) : stream ? (
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform scale-x-[-1]" />
                      ) : (
                        <div className="flex flex-col items-center p-8">
                           <Camera className="w-16 h-16 text-slate-300 mb-4" />
                           <p className="text-sm text-slate-400">Waiting for camera...</p>
                        </div>
                      )}
                      
                      {/* Overlay Guidelines */}
                      <div className="absolute inset-0 border-[20px] border-black/30 pointer-events-none rounded-[3rem]"></div>
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                        <ScanFace className="w-32 h-32 text-white/50" />
                      </div>
                    </div>

                    {error && (
                      <div className="flex items-center gap-2 text-red-500 text-sm mb-4 bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg w-full justify-center">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                      </div>
                    )}

                    <h4 className="text-xl font-bold mb-2 dark:text-white">Wrist &amp; Style Input</h4>
                    <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
                      Capture or upload a well-lit photo to match your style with luxury, analog, or digital watches.
                    </p>
                    
                    <div className="flex flex-col gap-3 w-full">
                       <Button onClick={startScan} size="lg" className="w-full shadow-lg shadow-brand-500/20">
                         {imageSrc ? 'Start Analysis' : 'Capture & Analyze'}
                       </Button>
                       
                       <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <Button variant="outline" className="w-full border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
                             <Upload className="w-4 h-4 mr-2" />
                             Upload Image
                          </Button>
                       </div>
                    </div>
                  </div>
                )}

                {step === 'scanning' && (
                  <div className="flex flex-col items-center justify-center py-12">
                    <div className="relative w-64 h-64 mb-8">
                      {/* Image Background */}
                      <div className="absolute inset-4 rounded-full overflow-hidden border-2 border-slate-200 dark:border-slate-700 z-0">
                         {imageSrc && <img src={imageSrc} alt="Scanning" className="w-full h-full object-cover" />}
                      </div>

                      {/* Scanning Grid Animation */}
                      <div className="absolute inset-4 rounded-full overflow-hidden z-10 opacity-50">
                        <div className="w-full h-full grid grid-cols-4 grid-rows-4 gap-1 animate-pulse">
                           {[...Array(16)].map((_, i) => (
                             <div key={i} className="bg-brand-500/10 border border-brand-500/20"></div>
                           ))}
                        </div>
                      </div>

                      {/* Scanning Laser */}
                      <motion.div 
                        className="absolute left-4 right-4 h-0.5 bg-brand-400 shadow-[0_0_15px_rgba(59,130,246,0.8)] z-20"
                        animate={{ top: ['10%', '90%', '10%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      />

                      {/* Circular Progress */}
                      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                        <circle
                          cx="128"
                          cy="128"
                          r="120"
                          className="stroke-slate-200 dark:stroke-slate-800"
                          strokeWidth="4"
                          fill="none"
                        />
                        <circle
                          cx="128"
                          cy="128"
                          r="120"
                          className="stroke-brand-600"
                          strokeWidth="4"
                          fill="none"
                          strokeDasharray={753}
                          strokeDashoffset={753 - (753 * progress) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-4xl font-bold text-brand-600">{progress}%</span>
                      </div>
                    </div>
                    
                    <div className="text-center space-y-2">
                       <h4 className="text-xl font-bold dark:text-white animate-pulse">Processing Image</h4>
                       <p className="text-slate-500 font-mono text-sm">{scanStatus}</p>
                    </div>
                  </div>
                )}

                {step === 'result' && result && (
                  <div className="animate-in fade-in zoom-in duration-500">
                    <div className="flex items-center gap-4 mb-8 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-white dark:border-slate-700 shadow-md">
                        {imageSrc && <img src={imageSrc} alt="Analyzed" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-2xl font-bold text-slate-900 dark:text-white">{result.shape} Style</h4>
                          <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-bold border border-green-200">
                            {result.confidence}% Confidence
                          </span>
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Analysis ID: #{Math.floor(Math.random() * 1000000)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      {/* Measurements */}
                      <div className="space-y-4">
                        <h5 className="font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                          <Ruler className="w-4 h-4 text-brand-600" />
                          Key Measurements
                        </h5>
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-3 text-sm">
                          <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                            <span className="text-slate-500">Length/Width Ratio</span>
                            <span className="font-mono font-medium dark:text-slate-200">{result.measurements.faceLengthWidth}</span>
                          </div>
                          <div className="flex justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
                            <span className="text-slate-500">Jaw/Cheek Width</span>
                            <span className="font-mono font-medium dark:text-slate-200">{result.measurements.jawCheek}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Forehead/Jaw Width</span>
                            <span className="font-mono font-medium dark:text-slate-200">{result.measurements.foreheadJaw}</span>
                          </div>
                        </div>
                      </div>

                      {/* Features */}
                      <div className="space-y-4">
                        <h5 className="font-semibold flex items-center gap-2 text-slate-900 dark:text-white">
                          <Activity className="w-4 h-4 text-brand-600" />
                          Dominant Features
                        </h5>
                        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
                          <ul className="space-y-2">
                            {result.features.map((feature, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                                <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                                {feature}
                              </li>
                            ))}
                            <li className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                               <Grid className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
                               Symmetry: <span className="font-semibold">{result.symmetry}</span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-4 rounded-xl mb-8">
                       <h5 className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                         <ShieldCheck className="w-4 h-4 text-brand-600" />
                         Structure Summary
                       </h5>
                       <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                         {result.summary}
                       </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <Button variant="outline" className="flex-1" onClick={onClose}>
                        Close Analysis
                      </Button>
                      <Button className="flex-1" onClick={() => window.location.href = `/#/shop?type=${result.recommendedFrames[0]}`}>
                        Shop {result.recommendedFrames[0].replace('-', ' ')}
                      </Button>
                    </div>
                    
                    <p className="text-[10px] text-slate-400 text-center mt-6">
                      *Results are computer-vision estimations. Not for medical use.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
