import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface TiltCardProps {
    children: React.ReactNode;
    className?: string;
    intensity?: number;
}

export const TiltCard: React.FC<TiltCardProps> = ({
    children,
    className = "",
    intensity = 20
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const [hovering, setHovering] = useState(false);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 150, damping: 15 });
    const mouseY = useSpring(y, { stiffness: 150, damping: 15 });

    useEffect(() => {
        const handleOrientation = (e: DeviceOrientationEvent) => {
            if (hovering) return; // Mouse interaction takes precedence

            // Limit tilt range for subtle effect on mobile
            const MAX_TILT = 15;
            const gamma = e.gamma || 0; // Left/Right tilt (-90 to 90)
            const beta = e.beta || 0;   // Front/Back tilt (-180 to 180)

            // Normalize to -0.5 to 0.5 range based on MAX_TILT
            // We clamp values to avoid extreme flipping
            const xVal = Math.min(Math.max(gamma, -MAX_TILT), MAX_TILT) / (MAX_TILT * 2);
            const yVal = Math.min(Math.max(beta - 45, -MAX_TILT), MAX_TILT) / (MAX_TILT * 2); // Subtract 45 for natural holding position

            x.set(xVal);
            y.set(yVal);
        };

        // Check if device supports orientation and is likely mobile
        if (typeof window !== 'undefined' && window.DeviceOrientationEvent && window.matchMedia("(pointer: coarse)").matches) {
            window.addEventListener('deviceorientation', handleOrientation);
        }

        return () => {
            if (typeof window !== 'undefined') {
                window.removeEventListener('deviceorientation', handleOrientation);
            }
        };
    }, [hovering, x, y]);

    const rotateX = useTransform(mouseY, [-0.5, 0.5], [intensity, -intensity]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], [-intensity, intensity]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!ref.current) return;

        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        const mouseXFromCenter = e.clientX - rect.left - width / 2;
        const mouseYFromCenter = e.clientY - rect.top - height / 2;

        x.set(mouseXFromCenter / width);
        y.set(mouseYFromCenter / height);
    };

    const handleMouseLeave = () => {
        setHovering(false);
        x.set(0);
        y.set(0);
    };

    const handleMouseEnter = () => {
        setHovering(true);
    };

    return (
        <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onMouseEnter={handleMouseEnter}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className={`relative will-change-transform ${className}`}
        >
            <div
                style={{
                    transform: "translateZ(30px)",
                }}
                className="pointer-events-auto"
            >
                {children}
            </div>

            {/* Glare/Highlight effect */}
            <motion.div
                className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/0 pointer-events-none rounded-2xl z-50"
                style={{
                    opacity: hovering ? 1 : 0,
                }}
                animate={{ opacity: hovering ? 0.4 : 0 }}
            />
        </motion.div>
    );
};
