import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn'; // I'll create this utility next

const GlassContainer = ({ children, className, hover = false }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -5, transition: { duration: 0.2 } } : {}}
      className={cn(
        "glass rounded-3xl p-6 transition-all duration-300",
        className
      )}
    >
      {children}
    </motion.div>
  );
};

export default GlassContainer;
