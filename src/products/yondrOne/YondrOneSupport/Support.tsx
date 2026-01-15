import React from 'react';
import SupportCenterHeader from './component/SupportCenterHeader';
import SupportInfoSections from './component/SupportInfoSections';

interface SupportPageProps {
  className?: string;
  style?: React.CSSProperties;
}

const SupportPage: React.FC<SupportPageProps> = () => {
  return (
    <div 
      style={{
        backgroundColor: '#ffffff',
        height: '100vh',
        overflow: 'auto',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header Component */}
      <SupportCenterHeader />
      
      {/* Info Sections Component */}
      <SupportInfoSections />
    </div>
  );
};

export default SupportPage;