import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';
import { Button } from '../components/UI.jsx';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 animate-fade-in-up">
      <div className="w-16 h-16 rounded-2xl liquid-gradient-btn flex items-center justify-center text-white mb-6 shadow-lg shadow-indigo-600/25">
        <Compass className="w-8 h-8" />
      </div>
      <h1 className="text-5xl font-extrabold liquid-gradient-text mb-2 tracking-tight">404</h1>
      <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Page Not Found</h2>
      <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mb-6">
        The route you requested does not exist or has been relocated within the Career Pivot Coach workspace.
      </p>
      <Link to="/dashboard">
        <Button icon={ArrowLeft}>Return to Dashboard</Button>
      </Link>
    </div>
  );
};
