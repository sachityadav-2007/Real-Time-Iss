import React from 'react';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import ISSSection from './components/ISSSection';
import NewsSection from './components/NewsSection';
import Chatbot from './components/Chatbot';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AppProvider>
      <Toaster position="top-right" />
      <Layout>
        <div className="space-y-16">
          <ISSSection />
          <NewsSection />
        </div>
        <Chatbot />
      </Layout>
    </AppProvider>
  );
}

export default App;
