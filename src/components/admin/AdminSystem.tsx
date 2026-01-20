import React, { useEffect, useState } from 'react';
import { getSystemSettings, updateSystemSettings, createApprovalRequest } from '../../services/api';
import { Save, Power, Bot, ShoppingCart, AlertTriangle, FileText, Loader, Lock, CheckCircle, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '../Button';
import { useSystem } from '../../context/SystemContext';

export const AdminSystem: React.FC = () => {
  const { refreshSettings } = useSystem();
  const [settings, setSettings] = useState({
      maintenanceMode: false,
      allowCheckout: true,
      aiEnabled: true,
      gstEnabled: true,
      bannerMessage: ''
  });
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [originalSettings, setOriginalSettings] = useState<any>(null);

  useEffect(() => {
      fetchSettings();
  }, []);

  const fetchSettings = async () => {
      try {
          const data = await getSystemSettings();
          setSettings(data);
          setOriginalSettings(data);
      } catch (e) {
          console.error(e);
      }
      setLoading(false);
  };

  const handleSave = async () => {
      // General settings don't need approval
      await updateSystemSettings(settings);
      await refreshSettings(); // Update global context
      setOriginalSettings(settings);
      alert("Settings updated successfully.");
  };

  const handleDefault = () => {
      if(!window.confirm("Reset all settings to system defaults? Unsaved changes will be lost.")) return;
      setSettings({
          maintenanceMode: false,
          allowCheckout: true,
          aiEnabled: true,
          gstEnabled: true,
          bannerMessage: ''
      });
  };

  const handleReset = () => {
      if (originalSettings) {
          setSettings(originalSettings);
      }
  };

  const requestMaintenanceToggle = async () => {
      const newVal = !settings.maintenanceMode;
      const action = newVal ? "ENABLE" : "DISABLE";
      
      if(!window.confirm(`Request to ${action} Maintenance Mode? This requires peer approval.`)) return;

      setRequesting(true);
      try {
          // Submit approval request instead of direct update
          await createApprovalRequest('MAINTENANCE_TOGGLE', { maintenanceMode: newVal });
          alert("Request submitted. Another admin must approve this action.");
      } catch (e) {
          alert("Failed to submit request.");
      }
      setRequesting(false);
  };

  const toggle = (key: keyof typeof settings) => {
      if (key === 'maintenanceMode') {
          requestMaintenanceToggle();
      } else {
          setSettings(prev => ({ ...prev, [key]: !prev[key] }));
      }
  };

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings);

  if(loading) return <div className="p-12 flex justify-center"><Loader className="w-8 h-8 animate-spin dark:text-white" /></div>;

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in">
      
      <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-6 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-slate-200 dark:bg-slate-800 rounded-full">
            <Lock className="w-6 h-6 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">System Governance</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Critical actions (like Maintenance Mode) are protected by Multi-Admin Approval.</p>
          </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* CRITICAL SWITCHES */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <Power className="w-5 h-5 text-slate-500 dark:text-slate-400" /> Critical Operations
              </h3>
              
              <div className="flex items-center justify-between">
                  <div>
                      <p className="font-bold text-slate-800 dark:text-white">Maintenance Mode</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Take site offline. Requires Approval.</p>
                  </div>
                  <button 
                    onClick={() => toggle('maintenanceMode')} 
                    disabled={requesting}
                    className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${settings.maintenanceMode ? 'bg-red-600' : 'bg-slate-300 dark:bg-slate-700'}`}
                  >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.maintenanceMode ? 'left-7' : 'left-1'}`}></div>
                  </button>
              </div>

              <div className="flex items-center justify-between">
                  <div>
                      <p className="font-bold text-slate-800 dark:text-white">Checkout System</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Allow new orders to be placed.</p>
                  </div>
                  <button onClick={() => toggle('allowCheckout')} className={`w-12 h-6 rounded-full transition-colors relative ${settings.allowCheckout ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.allowCheckout ? 'left-7' : 'left-1'}`}></div>
                  </button>
              </div>
          </div>

          {/* FEATURE TOGGLES */}
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 space-y-6">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <Bot className="w-5 h-5 text-slate-500 dark:text-slate-400" /> Feature Management
              </h3>
              
              <div className="flex items-center justify-between">
                  <div>
                      <p className="font-bold text-slate-800 dark:text-white">AI Stylist & Eye Test</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Enable backend AI processing costs.</p>
                  </div>
                  <button onClick={() => toggle('aiEnabled')} className={`w-12 h-6 rounded-full transition-colors relative ${settings.aiEnabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.aiEnabled ? 'left-7' : 'left-1'}`}></div>
                  </button>
              </div>

              <div className="flex items-center justify-between">
                  <div>
                      <p className="font-bold text-slate-800 dark:text-white">GST Compliance</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Show taxes on invoices and checkout.</p>
                  </div>
                  <button onClick={() => toggle('gstEnabled')} className={`w-12 h-6 rounded-full transition-colors relative ${settings.gstEnabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${settings.gstEnabled ? 'left-7' : 'left-1'}`}></div>
                  </button>
              </div>
          </div>
      </div>

      {/* CONTENT */}
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-slate-500 dark:text-slate-400" /> Site Content
          </h3>
          
          <div className="space-y-4">
              <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Global Banner Message</label>
                    {settings.bannerMessage && (
                        <button 
                            onClick={() => setSettings({...settings, bannerMessage: ''})}
                            className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1"
                        >
                            <Trash2 className="w-3 h-3" /> Clear
                        </button>
                    )}
                  </div>
                  <input 
                    className="w-full p-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:border-brand-500 outline-none placeholder-slate-400 transition-all focus:ring-1 focus:ring-brand-500" 
                    placeholder="e.g. Sale 50% Off - Use Code SAVE50" 
                    value={settings.bannerMessage}
                    onChange={(e) => setSettings({...settings, bannerMessage: e.target.value})}
                  />
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Leave empty to hide banner.</p>
              </div>
          </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
         <Button onClick={handleDefault} variant="outline" className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-900 hover:bg-red-50 dark:hover:bg-red-900/20">
             <RotateCcw className="w-4 h-4 mr-2" /> Reset Defaults
         </Button>
         {hasChanges && (
             <Button onClick={handleReset} variant="outline" className="text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700">
                 <RotateCcw className="w-4 h-4 mr-2" /> Discard Changes
             </Button>
         )}
         <Button onClick={handleSave} size="lg" className="w-48 shadow-lg text-white bg-brand-600 hover:bg-brand-700 border-none">
             <Save className="w-5 h-5 mr-2" /> Save Settings
         </Button>
      </div>
    </div>
  );
};
