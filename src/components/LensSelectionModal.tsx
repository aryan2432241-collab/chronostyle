import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ChevronRight, Info, Shield, Zap, Eye, Sun } from 'lucide-react';
import { VisionType, LensPackage } from '../types';
import { VISION_TYPES } from '../constants';
import { Button } from './Button';

interface LensSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (lens: LensPackage, visionType: VisionType) => void;
    productType: string; // 'eyeglasses' | 'sunglasses' | 'contact-lenses'
}

export const LensSelectionModal: React.FC<LensSelectionModalProps> = ({
    isOpen,
    onClose,
    onSelect,
    productType
}) => {
    const [step, setStep] = useState<1 | 2>(1);
    const [selectedVision, setSelectedVision] = useState<VisionType | null>(null);

    // Reset state when opening
    React.useEffect(() => {
        if (isOpen) {
            setStep(1);
            setSelectedVision(null);
        }
    }, [isOpen]);

    const handleVisionSelect = (type: VisionType) => {
        setSelectedVision(type);
        setStep(2);
    };

    const handleBack = () => {
        setStep(1);
        setSelectedVision(null);
    };

    const handlePackageSelect = (pkg: LensPackage) => {
        if (selectedVision) {
            onSelect(pkg, selectedVision);
            onClose();
        }
    };

    // Filter vision types based on product type
    const availableVisionTypes = VISION_TYPES.filter(v => {
        // If sunglasses, maybe limit options or default to Frame Only/Zero Power + Power
        // For MVP, show all compatible types
        if (productType === 'contact-lenses') return false; // Contacts handled differently
        return true;
    });

    const getStepTitle = () => {
        if (step === 1) return "What do you use your glasses for?";
        if (step === 2) return `Select your ${selectedVision?.name} Package`;
        return "";
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        {/* Modal Content */}
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            {/* Header */}
                            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white dark:bg-slate-900 sticky top-0 z-10">
                                <div className="flex items-center gap-2">
                                    {step === 2 && (
                                        <button onClick={handleBack} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                                            <ChevronRight className="w-5 h-5 rotate-180" />
                                        </button>
                                    )}
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                            {getStepTitle()}
                                        </h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Step {step} of 2
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 overflow-y-auto custom-scrollbar">
                                {step === 1 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {availableVisionTypes.map(type => (
                                            <motion.button
                                                key={type.id}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => handleVisionSelect(type)}
                                                className="flex flex-col items-center text-center p-6 border-2 border-slate-100 dark:border-slate-800 rounded-xl hover:border-brand-500 dark:hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-all group"
                                            >
                                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4 group-hover:bg-brand-100 dark:group-hover:bg-brand-900/50 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                                                    {type.id === 'single_vision' && <Eye className="w-6 h-6" />}
                                                    {type.id === 'bifocal' && <Info className="w-6 h-6" />}
                                                    {type.id === 'zero_power' && <Shield className="w-6 h-6" />}
                                                    {type.id === 'frame_only' && <Sun className="w-6 h-6" />}
                                                </div>
                                                <h3 className="font-bold text-slate-900 dark:text-white mb-1">
                                                    {type.name}
                                                </h3>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    {type.description}
                                                </p>
                                            </motion.button>
                                        ))}
                                    </div>
                                )}

                                {step === 2 && selectedVision && (
                                    <div className="space-y-4">
                                        {selectedVision.packages.map(pkg => (
                                            <motion.div
                                                key={pkg.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`relative border rounded-xl overflow-hidden transition-all ${pkg.isBestSeller
                                                        ? 'border-brand-500 ring-1 ring-brand-500 bg-brand-50/10'
                                                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                                                    }`}
                                            >
                                                {pkg.isBestSeller && (
                                                    <div className="absolute top-0 right-0 bg-brand-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">
                                                        BEST SELLER
                                                    </div>
                                                )}
                                                <div className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                                                    <div className="flex-1">
                                                        <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                                                            {pkg.name}
                                                            {pkg.price === 0 && <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 px-2 py-0.5 rounded-full">Included</span>}
                                                        </h3>
                                                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-3">
                                                            {pkg.description}
                                                        </p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {pkg.features.map((feature, i) => (
                                                                <span key={i} className="text-xs font-medium px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1">
                                                                    <Check className="w-3 h-3 text-green-500" />
                                                                    {feature}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-4 min-w-[120px]">
                                                        <div className="text-right sm:text-center">
                                                            <p className="text-sm text-slate-500 dark:text-slate-400">Price</p>
                                                            <p className="text-xl font-bold text-slate-900 dark:text-white">
                                                                {pkg.price > 0 ? `₹${pkg.price}` : 'Free'}
                                                            </p>
                                                        </div>
                                                        <Button
                                                            size="sm"
                                                            onClick={() => handlePackageSelect(pkg)}
                                                            className="w-full sm:w-auto"
                                                        >
                                                            Select Package
                                                        </Button>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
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
