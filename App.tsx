import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Toaster } from 'sonner';
import Home from './pages/Home';
import Income from './pages/Income';
import Expenses from './pages/Expenses';
import Chat from './pages/Chat';
import Customise from './pages/Customise';
import Settings from './pages/Settings';
import Profile from './pages/Profile';

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/chat" replace />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/home" element={<Home />} />
            <Route path="/income" element={<Income />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/customise" element={<Customise />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </HashRouter>
        <Toaster position="top-center" theme="dark" />
      </AppProvider>
    </QueryClientProvider>
  );
}