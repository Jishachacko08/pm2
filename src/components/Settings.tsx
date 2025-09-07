import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Globe,
  DollarSign,
  Calendar,
  Clock,
  User,
  Bell,
  Shield,
  Palette,
  Save,
  Check
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useApp } from '../contexts/AppContext';
import api from '../api';
import { useAuth } from '../contexts/AuthContext';

interface UserSettings {
  country: string;
  currency: string;
  dateFormat: string;
  timeFormat: string;
  timezone: string;
  language: string;
  theme: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    reminders: boolean;
    payments: boolean;
    maintenance: boolean;
  };
  privacy: {
    profileVisibility: string;
    dataSharing: boolean;
    analytics: boolean;
  };
}

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'privacy' | 'appearance'>('general');
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { refreshSettings, theme, setTheme } = useApp();
  const { token, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
   const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    country: 'US',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12',
    timezone: 'America/New_York',
    language: 'en',
    theme: 'light',
    notifications: {
      email: true,
      push: true,
      sms: false,
      reminders: true,
      payments: true,
      maintenance: true
    },
    privacy: {
      profileVisibility: 'private',
      dataSharing: false,
      analytics: true
    }
  });

  const countries = [
    { code: 'US', name: 'United States', currency: 'USD' },
    { code: 'CA', name: 'Canada', currency: 'CAD' },
    { code: 'GB', name: 'United Kingdom', currency: 'GBP' },
    { code: 'AU', name: 'Australia', currency: 'AUD' },
    { code: 'DE', name: 'Germany', currency: 'EUR' },
    { code: 'FR', name: 'France', currency: 'EUR' },
    { code: 'JP', name: 'Japan', currency: 'JPY' },
    { code: 'IN', name: 'India', currency: 'INR' },
    { code: 'BR', name: 'Brazil', currency: 'BRL' },
    { code: 'MX', name: 'Mexico', currency: 'MXN' }
  ];

  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
    { code: 'MXN', name: 'Mexican Peso', symbol: '$' }
  ];

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Toronto',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Kolkata',
    'Australia/Sydney'
  ];

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'zh', name: 'Chinese' },
    { code: 'hi', name: 'Hindi' }
  ];

  const handleCountryChange = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    if (country) {
      setSettings(prev => ({
        ...prev,
        country: countryCode,
        currency: country.currency
      }));
    }
  };



  // Inside the Settings component
  // const handleSave = async () => {
  //   try {
  //     await api.post('/settings', settings, {
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem('token')}`, // Adjust based on your auth setup
  //       },
  //     });
  //     setShowSaveToast(true);
  //     await refreshSettings();
  //     setTimeout(() => setShowSaveToast(false), 3000);
  //   } catch (error) {
  //     console.error('Error saving settings:', error);
  //     // Handle error (e.g., show error toast)
  //   }
  // };
  useEffect(() => {
    const saved = localStorage.getItem('settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure parsed is an object with the expected structure
        if (parsed && typeof parsed === 'object') {
          setSettings(parsed); // Set the full settings object
        } else {
          console.error('Invalid settings data in localStorage:', parsed);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error parsing settings from localStorage:', error);
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure parsed is an object with the expected structure
        if (parsed && typeof parsed === 'object') {
          setNotifications(parsed); // Set the full settings object
        } else {
          console.error('Invalid settings data in localStorage:', parsed);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Error parsing settings from localStorage:', error);
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Fetch settings when component mounts
  const handleSave = async () => {
    try {
      await api.post('/settings', settings, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setShowSaveToast(true);
      setTheme(settings.theme); // Update global theme immediately
      await refreshSettings();
      setTimeout(() => setShowSaveToast(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    }
  };

    const handleDeleteAccount = async () => {
    try {
      await api.delete('/settings/delete-account', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      toast.success('Account and associated data soft deleted successfully');
      localStorage.removeItem('token');
      window.location.href = '/pm_react_laravel/login';
    } catch (error) {
      console.error('Error soft deleting account:', error);
      toast.error('Failed to soft delete account');
    } finally {
      setShowDeleteConfirm(false);
    }
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setSettings(response.data);
        setTheme(response.data.theme || 'light'); // Sync theme with fetched settings
      } catch (error) {
        console.error('Error fetching settings:', error);
        // toast.error('Failed to fetch settings');
      }
    };
    fetchSettings();
  }, [setTheme]);
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await api.get('/notifications', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setNotifications(response.data);
      } catch (error) {
        console.error('Error fetching notifications:', error);
        // toast.error('Failed to fetch notifications');
      }
    };
    fetchNotifications();
  }, []);
  useEffect(() => {
    const applyTheme = (theme: string) => {
      const html = document.documentElement;

      if (theme === 'dark') {
        html.classList.add('dark');
      } else if (theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        html.classList.toggle('dark', prefersDark);

        // Listen for OS theme changes in auto mode
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = (e: MediaQueryListEvent) => {
          html.classList.toggle('dark', e.matches);
        };
        mq.addEventListener('change', handleChange);
        return () => mq.removeEventListener('change', handleChange);
      } else {
        html.classList.remove('dark');
      }
    };

    applyTheme(settings.theme);
    localStorage.setItem('theme', settings.theme);
    setTheme(settings.theme);
  }, [settings.theme, setTheme]);

  const handleDownloadData = async () => {
    setIsDownloading(true);
    try {
      const token = localStorage.getItem('token');
      console.log('Frontend Token:', token);
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await api.get('/download-data', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: 'blob',
      });

      // Log response headers for debugging
      console.log('Response Headers:', response.headers);

      // Check Content-Type
      const contentType = response.headers['content-type'];
      if (!contentType.includes('application/pdf')) {
        const text = await response.data.text();
        console.error('Unexpected Content-Type:', contentType, 'Response:', text);
        throw new Error(`Invalid response format: ${text}`);
      }

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      const contentDisposition = response.headers['content-disposition'];
      const fileName = contentDisposition
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '') || 'company_data.pdf'
        : 'company_data.pdf';
      link.download = fileName;

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success('Data exported successfully');
    } catch (error) {
      console.error('Error downloading data:', error);
      let errorMessage = 'Failed to download data';
      if (error.response) {
        const contentType = error.response.headers['content-type'];
        if (contentType.includes('application/json')) {
          const text = await error.response.data.text();
          try {
            const json = JSON.parse(text);
            errorMessage = json.message || text;
          } catch (e) {
            errorMessage = text;
          }
        } else {
          errorMessage = error.message;
        }
      } else {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsDownloading(false);
    }
  };

  const tabs = [
    { id: 'general', name: 'General', icon: SettingsIcon },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'privacy', name: 'Privacy', icon: Shield },
    { id: 'appearance', name: 'Appearance', icon: Palette }
  ];

  return (
    <div className="space-y-8">
      {/* Toast Notification */}
      {showSaveToast && (
        <div className="fixed top-4 right-4 z-50 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center animate-slide-in">
          <Check className="h-5 w-5 mr-3" />
          <span className="font-medium">Settings saved successfully!</span>
        </div>
      )}
        {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-red-900 mb-4">Confirm Account Deletion</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to soft delete your account? This will mark your account and all associated data (properties, tenants, units, taxes, and collections) as deleted, but they can be restored by an administrator. This action can be undone by contacting support.
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">Manage your account preferences and system settings</p>
        </div>
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <Save className="h-5 w-5 mr-2" />
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors ${activeTab === tab.id
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            {/* General Settings */}
            {activeTab === 'general' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Globe className="h-6 w-6 mr-2" />
                    Regional Settings
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                      <select
                        value={settings.country}
                        onChange={(e) => handleCountryChange(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {countries.map(country => (
                          <option key={country.code} value={country.code}>
                            {country.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                      <select
                        value={settings.currency}
                        onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {currencies.map(currency => (
                          <option key={currency.code} value={currency.code}>
                            {currency.symbol} {currency.name} ({currency.code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                      <select
                        value={settings.language}
                        onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {languages.map(language => (
                          <option key={language.code} value={language.code}>
                            {language.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                      <select
                        value={settings.timezone}
                        onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {timezones.map(timezone => (
                          <option key={timezone} value={timezone}>
                            {timezone.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-8">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Calendar className="h-6 w-6 mr-2" />
                    Date & Time Format
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date Format</label>
                      <select
                        value={settings.dateFormat}
                        onChange={(e) => setSettings({ ...settings, dateFormat: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="MM/DD/YYYY">MM/DD/YYYY (12/31/2024)</option>
                        <option value="DD/MM/YYYY">DD/MM/YYYY (31/12/2024)</option>
                        <option value="YYYY-MM-DD">YYYY-MM-DD (2024-12-31)</option>
                        <option value="DD MMM YYYY">DD MMM YYYY (31 Dec 2024)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Time Format</label>
                      <select
                        value={settings.timeFormat}
                        onChange={(e) => setSettings({ ...settings, timeFormat: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="12">12-hour (2:30 PM)</option>
                        <option value="24">24-hour (14:30)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notification Settings */}
            {activeTab === 'notifications' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Bell className="h-6 w-6 mr-2" />
                    Notification Preferences
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Delivery Methods</h3>
                      <div className="space-y-4">
                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Email Notifications</div>
                            <div className="text-sm text-gray-600">Receive notifications via email</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.notifications.email}
                            onChange={(e) => setSettings({
                              ...settings,
                              notifications: { ...settings.notifications, email: e.target.checked }
                            })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Types</h3>
                      <div className="space-y-4">
                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Payment Reminders</div>
                            <div className="text-sm text-gray-600">Get notified about upcoming and overdue payments</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.notifications.reminders}
                            onChange={(e) => setSettings({
                              ...settings,
                              notifications: { ...settings.notifications, reminders: e.target.checked }
                            })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Payment Confirmations</div>
                            <div className="text-sm text-gray-600">Get notified when payments are received</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.notifications.payments}
                            onChange={(e) => setSettings({
                              ...settings,
                              notifications: { ...settings.notifications, payments: e.target.checked }
                            })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Maintenance Requests</div>
                            <div className="text-sm text-gray-600">Get notified about maintenance requests and updates</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={settings.notifications.maintenance}
                            onChange={(e) => setSettings({
                              ...settings,
                              notifications: { ...settings.notifications, maintenance: e.target.checked }
                            })}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Privacy Settings */}
            {activeTab === 'privacy' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Shield className="h-6 w-6 mr-2" />
                    Privacy & Security
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Profile Visibility</label>
                      <select
                        value={settings.privacy.profileVisibility}
                        onChange={(e) => setSettings({
                          ...settings,
                          privacy: { ...settings.privacy, profileVisibility: e.target.value }
                        })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="private">Private - Only visible to you</option>
                        <option value="team">Team - Visible to team members</option>
                        <option value="public">Public - Visible to everyone</option>
                      </select>
                    </div>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">Data Sharing</div>
                        <div className="text-sm text-gray-600">Allow sharing of anonymized usage data to improve the service</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.privacy.dataSharing}
                        onChange={(e) => setSettings({
                          ...settings,
                          privacy: { ...settings.privacy, dataSharing: e.target.checked }
                        })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                      />
                    </label>

                    <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">Analytics</div>
                        <div className="text-sm text-gray-600">Allow collection of analytics data to improve user experience</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.privacy.analytics}
                        onChange={(e) => setSettings({
                          ...settings,
                          privacy: { ...settings.privacy, analytics: e.target.checked }
                        })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t pt-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Data Management</h3>
                  <div className="space-y-4">
                    <button
                      onClick={handleDownloadData}
                      disabled={isDownloading}
                      className={`w-full text-left p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors ${isDownloading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                    >
                      <div className="font-medium text-blue-900">Download Your Data</div>
                      <div className="text-sm text-blue-700">
                        {isDownloading ? 'Downloading...' : 'Export all your properties, tenants, and units data in a portable format'}
                      </div>
                    </button>

                    <button onClick={() => setShowDeleteConfirm(true)} className="w-full text-left p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                      <div className="font-medium text-red-900">Delete Account</div>
                      <div className="text-sm text-red-700">Permanently delete your account and all associated data</div>
                    </button>
                     
                  </div>
                </div>
              </div>
            )}

            {/* Appearance Settings */}
            {activeTab === 'appearance' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <Palette className="h-6 w-6 mr-2" />
                    Appearance & Theme
                  </h2>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-4">Theme</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className={`relative p-4 border-2 rounded-lg cursor-pointer transition-colors ${settings.theme === 'light' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}>
                          <input
                            type="radio"
                            name="theme"
                            value="light"
                            checked={settings.theme === 'light'}
                            onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <div className="w-full h-20 bg-white border border-gray-200 rounded-lg mb-3 flex items-center justify-center">
                              <div className="w-8 h-8 bg-gray-100 rounded"></div>
                            </div>
                            <div className="font-medium text-gray-900">Light</div>
                            <div className="text-sm text-gray-600">Clean and bright interface</div>
                          </div>
                        </label>

                        <label className={`relative p-4 border-2 rounded-lg cursor-pointer transition-colors ${settings.theme === 'dark' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}>
                          <input
                            type="radio"
                            name="theme"
                            value="dark"
                            checked={settings.theme === 'dark'}
                            onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <div className="w-full h-20 bg-gray-800 border border-gray-600 rounded-lg mb-3 flex items-center justify-center">
                              <div className="w-8 h-8 bg-gray-600 rounded"></div>
                            </div>
                            <div className="font-medium text-gray-900">Dark</div>
                            <div className="text-sm text-gray-600">Easy on the eyes</div>
                          </div>
                        </label>

                        <label className={`relative p-4 border-2 rounded-lg cursor-pointer transition-colors ${settings.theme === 'auto' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}>
                          <input
                            type="radio"
                            name="theme"
                            value="auto"
                            checked={settings.theme === 'auto'}
                            onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                            className="sr-only"
                          />
                          <div className="text-center">
                            <div className="w-full h-20 bg-gradient-to-r from-white to-gray-800 border border-gray-200 rounded-lg mb-3 flex items-center justify-center">
                              <div className="w-8 h-8 bg-gradient-to-r from-gray-100 to-gray-600 rounded"></div>
                            </div>
                            <div className="font-medium text-gray-900">Auto</div>
                            <div className="text-sm text-gray-600">Matches system preference</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Display Options</h3>
                      <div className="space-y-4">
                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Compact Mode</div>
                            <div className="text-sm text-gray-600">Show more content in less space</div>
                          </div>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">High Contrast</div>
                            <div className="text-sm text-gray-600">Increase contrast for better visibility</div>
                          </div>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>

                        <label className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div>
                            <div className="font-medium text-gray-900">Animations</div>
                            <div className="text-sm text-gray-600">Enable smooth transitions and animations</div>
                          </div>
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-5 w-5"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Settings;