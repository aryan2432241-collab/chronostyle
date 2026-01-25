import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, ScanFace, CheckCircle, Loader } from 'lucide-react';
import { Button } from './Button';

interface FaceScanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FaceScanModal: React.FC<FaceScanModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<'camera' | 'scanning' | 'result'>('camera');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep('camera');
      setProgress(0);
    }
  }, [isOpen]);

  const startScan = () => {
    setStep('scanning');
    let p = 0;
    const interval = setInterval(() => {
      p += 2;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setTimeout(() => setStep('result'), 500);
      }
    }, 50);
  };

  const recommendedShape = "Round"; // Mock result
  const matchPercentage = 94;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={onClose}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700"
              onClick={e => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ScanFace className="w-5 h-5 text-brand-600" />
                  <h3 className="font-bold text-slate-900 dark:text-white">AI Face Analysis</h3>
                </div>
                <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6">
                {step === 'camera' && (
                  <div className="flex flex-col items-center text-center">
                    <div className="w-64 h-64 bg-slate-100 dark:bg-slate-800 rounded-full mb-6 flex items-center justify-center relative overflow-hidden border-4 border-dashed border-slate-300 dark:border-slate-700">
                      <Camera className="w-16 h-16 text-slate-400" />
                      <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/10 to-transparent pointer-events-none" />
                    </div>
                    <h4 className="text-xl font-bold mb-2 dark:text-white">Ready to Scan?</h4>
                    <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
                      Position your face in the center. Our AI will analyze your facial features to find the perfect frame shape.
                    </p>
                    <Button onClick={startScan} className="w-full">
                      Start Analysis
                    </Button>
                  </div>
                )}

                {step === 'scanning' && (
                  <div className="flex flex-col items-center text-center py-8">
                    <div className="relative w-48 h-48 mb-8">
                      {/* Scanning Ring */}
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          className="stroke-slate-200 dark:stroke-slate-700"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="96"
                          cy="96"
                          r="88"
                          className="stroke-brand-600"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={553}
                          strokeDashoffset={553 - (553 * progress) / 100}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-bold text-brand-600">{progress}%</span>
                      </div>
                    </div>
                    <h4 className="text-lg font-medium animate-pulse dark:text-white">Analyzing facial structure...</h4>
                  </div>
                )}

                {step === 'result' && (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </div>
                    <h4 className="text-xl font-bold mb-1 dark:text-white">Analysis Complete!</h4>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
                      Based on your measurements, you have an <strong>Oval Face Shape</strong>.
                    </p>
                    
                    <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl mb-6 text-left">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Recommended For You</p>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium dark:text-white">{recommendedShape} Frames</span>
                        <span className="text-green-600 text-sm font-bold">{matchPercentage}% Match</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                        <div className="bg-green-500 h-full" style={{ width: `${matchPercentage}%` }}></div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1" onClick={onClose}>
                        Close
                      </Button>
                      <Button className="flex-1" onClick={() => window.location.href = '/shop?shape=round'}>
                        Shop {recommendedShape}
                      </Button>
                    </div>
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
