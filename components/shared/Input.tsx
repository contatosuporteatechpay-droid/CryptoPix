import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ label, id, icon, ...props }) => {
  return (
    <div className="w-full">
      <label htmlFor={id} className="block text-sm font-medium text-slate-600 dark:text-dark-text-secondary mb-1">
        {label}
      </label>
      <div className="relative">
        {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">{icon}</div>}
        <input
          id={id}
          className={`w-full bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-dark-border rounded-lg py-2 text-slate-900 dark:text-dark-text focus:ring-2 focus:ring-brand-accent focus:border-brand-accent transition duration-200 ${icon ? 'pl-10' : 'px-3'}`}
          {...props}
        />
      </div>
    </div>
  );
};

export default Input;