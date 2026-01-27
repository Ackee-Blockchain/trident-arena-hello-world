import React from 'react';

// React Component Wrappers - No HTML tags used
export const Container: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const Heading: React.FC<{ level: 1 | 2 | 3 | 4; children: React.ReactNode; className?: string }> = ({ level, children, className = '' }) => {
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;
  return <Tag className={className}>{children}</Tag>;
};

export const Paragraph: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={className}>{children}</p>
);

export const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}> = ({ children, onClick, disabled = false, className = '', type = 'button' }) => (
  <button type={type} onClick={onClick} disabled={disabled} className={className}>
    {children}
  </button>
);

export const Input: React.FC<{
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  min?: string;
  step?: string;
  max?: number;
  placeholder?: string;
  className?: string;
}> = ({ type, value, onChange, min, step, max, placeholder, className = '' }) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    min={min}
    step={step}
    max={max}
    placeholder={placeholder}
    className={className}
  />
);

export const Label: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <label className={className}>{children}</label>
);

export const Span: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <span className={className}>{children}</span>
);

export const List: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <ul className={className}>{children}</ul>
);

export const ListItem: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <li className={className}>{children}</li>
);

export const Strong: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <strong>{children}</strong>
);

export const Nav: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <nav className={className}>{children}</nav>
);
