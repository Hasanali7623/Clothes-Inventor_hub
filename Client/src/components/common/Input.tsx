import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

const Input: React.FC<InputProps> = ({ 
  label, 
  error, 
  helperText, 
  icon,
  className = '', 
  ...props 
}) => {
  return (
    <div className="form-group" style={{ marginBottom: '1.25rem' }}>
      {label && (
        <label className="form-label" htmlFor={props.id} style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {label}
          {props.required && <span style={{ color: '#ef4444', marginLeft: '0.25rem' }}>*</span>}
        </label>
      )}
      <div className="input-container" style={{ position: 'relative' }}>
        {icon && (
          <div className="input-icon-wrapper" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', display: 'flex', alignItems: 'center', pointerEvents: 'none' }}>
            {icon}
          </div>
        )}
        <input 
          className={`futuristic-input form-input ${error ? 'form-input-error' : ''} ${className}`}
          style={{ 
            paddingLeft: icon ? '2.75rem' : '1rem',
            width: '100%',
            height: '44px',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            background: 'var(--surface-card)',
            color: 'var(--text-primary)',
            fontSize: '0.95rem',
            transition: 'all 0.2s ease'
          }}
          {...props}
        />
      </div>
      {error && <span className="form-error" style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{error}</span>}
      {helperText && !error && <span className="form-helper" style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.25rem', display: 'block' }}>{helperText}</span>}
    </div>
  );
};

export default Input;