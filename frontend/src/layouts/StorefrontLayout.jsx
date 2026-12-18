import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { NavBar } from '../components/storefront/NavBar';
import { Footer } from '../components/storefront/Footer';
import { api } from '../api/client';

export const StorefrontLayout = () => {
  const [settings, setSettings] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.getSettings()
      .then((data) => setSettings(data))
      .catch((err) => console.warn('Failed to load site settings:', err));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <NavBar
        settings={settings}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />
      <main className="flex-1">
        <Outlet context={{ settings, searchQuery, setSearchQuery }} />
      </main>
      <Footer settings={settings} />
    </div>
  );
};

export default StorefrontLayout;
