
import React from 'react';

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'danger' }> = ({ 
  className = '', 
  variant = 'primary', 
  children, 
  ...props 
}) => {
  const baseStyles = "px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 shadow-sm";
  
  const variants = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500 shadow-emerald-200 border border-transparent",
    secondary: "bg-teal-600 hover:bg-teal-700 text-white focus:ring-teal-500 shadow-teal-200 border border-transparent",
    outline: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 focus:ring-slate-400",
    danger: "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 focus:ring-red-500"
  };

  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode }> = ({ children, className = '', title, action }) => (
  <div className={`bg-white rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden ${className}`}>
    {title && (
      <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white">
        <h3 className="text-base font-bold text-slate-800 tracking-tight">{title}</h3>
        {action && <div>{action}</div>}
      </div>
    )}
    <div className="p-6">
      {children}
    </div>
  </div>
);

export const Badge: React.FC<{ level: string }> = ({ level }) => {
  const normalized = level.toLowerCase();
  
  let styles = "bg-slate-100 text-slate-700 ring-slate-500/10";
  let label = level;

  if (normalized === 'alto' || normalized === 'high') {
    styles = "bg-red-50 text-red-700 ring-red-600/20";
    label = "Alto Riesgo";
  } else if (normalized === 'medio' || normalized === 'medium') {
    styles = "bg-amber-50 text-amber-700 ring-amber-600/20";
    label = "Riesgo Medio";
  } else if (normalized === 'bajo' || normalized === 'low') {
    styles = "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
    label = "Bajo Riesgo";
  }

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${styles}`}>
      {label}
    </span>
  );
};

export const Spinner: React.FC = () => (
  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);
