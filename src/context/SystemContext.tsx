import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSystemSettings } from '../services/api';
import { SystemSettings } from '../types';

interface SystemContextType {
  settings: SystemSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const defaultSettings: SystemSettings = {
  maintenanceMode: false,
  allowCheckout: true,
  aiEnabled: true,
  gstEnabled: true,
  bannerMessage: ''
};

const SystemContext = createContext<SystemContextType>({
  settings: defaultSettings,
  loading: true,
  refreshSettings: async () => {},
});

export const SystemProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  const refreshSettings = async () => {
    try {
      const data = await getSystemSettings();
      // Merge with default to ensure all keys exist
      setSettings({ ...defaultSettings, ...data });
    } catch (error) {
      console.error("Failed to fetch system settings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SystemContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SystemContext.Provider>
  );
};

export const useSystem = () => useContext(SystemContext);
