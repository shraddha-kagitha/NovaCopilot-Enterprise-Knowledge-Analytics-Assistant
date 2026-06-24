import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatAssistant from './pages/ChatAssistant';
import KnowledgeBase from './pages/KnowledgeBase';
import SystemArchitecture from './pages/SystemArchitecture';
import './index.css';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'knowledge' | 'system'>('chat');

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <ChatAssistant />;
      case 'knowledge':
        return <KnowledgeBase />;
      case 'system':
        return <SystemArchitecture />;
      default:
        return <ChatAssistant />;
    }
  };

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
