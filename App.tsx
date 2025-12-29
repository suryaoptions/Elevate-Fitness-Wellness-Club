
import React from 'react';
import LandingPage from './components/LandingPage';
import ChatWidget from './components/ChatWidget';

const App: React.FC = () => {
  return (
    <div className="relative">
      <LandingPage />
      <ChatWidget />
    </div>
  );
};

export default App;
