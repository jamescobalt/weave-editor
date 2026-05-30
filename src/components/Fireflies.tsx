import React, { useMemo } from 'react';
import { motion } from 'motion/react';

interface FireflyProps {
  count?: number;
}

const Fireflies: React.FC<FireflyProps> = ({ count = 20 }) => {
  const fireflies = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      size: Math.random() * 4 + 2,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 5,
      driftX: Math.random() * 100 - 50,
      driftY: Math.random() * 100 - 50,
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {fireflies.map((firefly) => (
        <motion.div
          key={firefly.id}
          className="absolute rounded-full bg-yellow-300"
          style={{
            width: firefly.size,
            height: firefly.size,
            left: `${firefly.x}%`,
            top: `${firefly.y}%`,
            boxShadow: '0 0 10px 2px rgba(253, 224, 71, 0.5)',
          }}
          animate={{
            x: [0, firefly.driftX, -firefly.driftX, 0],
            y: [0, firefly.driftY, -firefly.driftY, 0],
            opacity: [0, 0.7, 0.2, 0.8, 0],
            scale: [1, 1.2, 0.8, 1.1, 1],
          }}
          transition={{
            duration: firefly.duration,
            repeat: Infinity,
            delay: firefly.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default Fireflies;
