import React from 'react';
import { Link } from 'react-router-dom';
import { Home, SearchX } from 'lucide-react';
import Button from './Button';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 w-40 h-40 bg-primary/10 blur-[60px] rounded-full -z-10" />
        <div className="w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
          <SearchX className="w-12 h-12 text-textSecondary" />
        </div>
      </div>
      <h1 className="text-6xl font-black text-white mb-4 tracking-tight">404</h1>
      <p className="text-xl text-textSecondary mb-2">Page not found</p>
      <p className="text-textSecondary mb-10 max-w-md">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/">
        <Button className="flex items-center gap-2">
          <Home className="w-5 h-5" /> Back to Discovery
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
