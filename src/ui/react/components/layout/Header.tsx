import React from 'react';
import { Button } from '../common/Button';
import './Header.css';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  onToggleTheme?: () => void;
  currentTheme?: 'dark' | 'light' | 'auto';
  children?: React.ReactNode;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onToggleTheme,
  currentTheme = 'dark',
  children,
  className = ''
}) => {
  return (
    <header className={`header ${className}`}>
      <div className="header__controls">
        {onToggleTheme && (
          <Button
            variant="secondary"
            size="small"
            onClick={onToggleTheme}
            className="header__theme-toggle"
            title="Basculer le thème"
          >
            {currentTheme === 'dark' ? '☀️' : '🌙'}
          </Button>
        )}
      </div>
      
      <div className="header__content">
        <h1 className="header__title">{title}</h1>
        {subtitle && <p className="header__subtitle">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
};
