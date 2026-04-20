import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className,
  disabled = false,
  ...props 
}) => {
  const variants = {
    primary: "relative overflow-hidden bg-gradient-premium text-white shadow-glow-primary hover:shadow-floating hover:-translate-y-1 hover:border-white/30 border border-white/10",
    secondary: "bg-surface border border-white/10 text-textPrimary hover:bg-white/5 hover:border-white/20 shadow-floating",
    outline: "bg-transparent border border-primary/50 text-white hover:bg-primary/10 hover:shadow-glow-primary hover:border-primary",
    ghost: "bg-transparent text-textSecondary hover:text-white hover:bg-white/5",
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "px-8 py-3.5 flex items-center justify-center rounded-full font-bold tracking-wide transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
