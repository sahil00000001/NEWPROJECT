import React from 'react';
import './ErrorMessage.scss';

interface ErrorMessageProps {
  msg: string | undefined;
  className?: string;
}

const ExIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path></svg>);    

const ErrorMessage: React.FC<ErrorMessageProps> = ({ msg, className }) => {
  if (!msg) return null;

  return <span className={`error-message ${className || ''}`}><ExIcon/>{msg}</span>;
};

export default ErrorMessage;


