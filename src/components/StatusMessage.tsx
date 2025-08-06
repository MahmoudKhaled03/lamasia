"use client";

import { ReactNode } from 'react';

interface StatusMessageProps {
  type: 'success' | 'error' | 'info' | 'warning';
  message: string | ReactNode;
  onClose?: () => void;
  showIcon?: boolean;
  allowHtml?: boolean;
  preserveWhitespace?: boolean;
}

const StatusMessage: React.FC<StatusMessageProps> = ({
  type,
  message,
  onClose,
  showIcon = true,
  allowHtml = false,
  preserveWhitespace = false
}) => {
  const colors = {
    success: 'bg-green-100 border-green-400 text-green-700',
    error: 'bg-red-100 border-red-400 text-red-700',
    info: 'bg-blue-100 border-blue-400 text-blue-700',
    warning: 'bg-yellow-100 border-yellow-400 text-yellow-700'
  };
  
  const icons = {
    success: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
      </svg>
    ),
    error: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    ),
    info: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1 7a1 1 0 01-1-1v-3a1 1 0 112 0v3a1 1 0 01-1 1z" clipRule="evenodd" />
      </svg>
    ),
    warning: (
      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
    )
  };
  
  const renderMessage = () => {
    if (typeof message === 'string') {
      if (allowHtml) {
        return <div dangerouslySetInnerHTML={{ __html: message }} />;
      } else if (preserveWhitespace) {
        return message.split('\n').map((line, i) => (
          <div key={i}>{line || <br />}</div>
        ));
      }
      return message;
    }
    return message;
  };
  
  return (
    <div className={`border px-4 py-3 rounded relative mb-4 ${colors[type]}`}>
      <div className="flex">
        {showIcon && (
          <div className="flex-shrink-0 mr-2">
            {icons[type]}
          </div>
        )}
        
        <div className={preserveWhitespace ? "whitespace-pre-line flex-grow" : "flex-grow"}>
          {renderMessage()}
        </div>
        
        {onClose && (
          <button 
            type="button" 
            className="flex-shrink-0 ml-auto -mr-1 -mt-1 text-current opacity-50 hover:opacity-100 transition-opacity"
            onClick={onClose}
            aria-label="Close"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default StatusMessage; 