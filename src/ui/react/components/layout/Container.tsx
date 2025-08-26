import React from 'react';
import './Container.css';

export interface ContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  maxWidth = 'lg',
  className = ''
}) => {
  const maxWidthClass = `container--${maxWidth}`;
  
  return (
    <div className={`container ${maxWidthClass} ${className}`}>
      {children}
    </div>
  );
};
