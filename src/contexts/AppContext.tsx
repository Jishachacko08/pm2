import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import api from '../api';
import { useAuth } from './AuthContext';
type ThemeMode = 'light' | 'dark' | 'auto';
type DateFormat = 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';

export interface Property {
  id: string;
  name: string;
  address: string;
  type: 'apartment' | 'house' | 'commercial';
  rent: number;
  status: 'available' | 'occupied' | 'maintenance';
  // image?: string;
  image?: string | File;
  createdAt: Date;
}

export interface Unit {
  id: string;
  propertyId: string;
  unitNumber: string;
  type: 'studio' | '1br' | '2br' | '3br' | '4br' | 'commercial';
  rent: number;
  size: number; // square feet
  status: 'available' | 'occupied' | 'maintenance';
  description?: string;
  amenities: string[];
  createdAt: Date;
}

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyId: string;
  unitIds: string[];
  rentAmount: number;
  moveInDate: Date;
  leaseEndDate: Date;
  status: 'active' | 'inactive';
  avatar?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: 'admin' | 'user' | 'property_manager';
  createdAt: Date;
  avatar?: string | File;
}

export interface Collection {
  id: string;
  agreementId: string;
  tenantId: string;
  propertyId: string;
  unitId?: string;
  amount: number;
  dueDate: Date;
  paidDate?: Date;
  status: 'pending' | 'paid' | 'overdue';
  method?: 'cash' | 'cheque' | 'neft' | 'rtgs';
  notes?: string;
}

export interface Tax {
  id: string;
  propertyId: string;
  type: 'property' | 'income' | 'other';
  amount: number;
  dueDate: Date;
  paidDate?: Date;
  status: 'pending' | 'paid' | 'overdue';
  description: string;
  paymentMode?: 'cash' | 'cheque' | 'neft' | 'rtgs';
}

interface AppContextType {
  properties: Property[];
  units: Unit[];
  tenants: Tenant[];
  users: User[];
  collections: Collection[];
  taxes: Tax[];
  currency: { code: string; symbol: string };
  theme: ThemeMode; // Add theme to context
  setTheme: (theme: ThemeMode) => void; // Added currency to context for user-specific currency handling
  formatCurrency: (amount: number) => string; // Added function to format amounts with currency symbol
  dateFormat: DateFormat; // Add dateFormat to context
  formatDate: (date: Date | undefined | null) => string;
  refreshSettings: () => Promise<void>;
  addProperty: (property: Omit<Property, 'id' | 'createdAt'>) => void;
  addUnit: (unit: Omit<Unit, 'id' | 'createdAt'>) => void;
  addTenant: (tenant: Omit<Tenant, 'id'>) => void;
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  addCollection: (collection: Omit<Collection, 'id'>) => void;
  addTax: (tax: Omit<Tax, 'id'>) => void;
  updateCollection: (id: string, updates: Partial<Collection>) => void;
  updateTax: (id: string, updates: Partial<Tax>) => void;
  updateTenant: (id: string, updates: Partial<Tenant>) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  updateUnit: (id: string, updates: Partial<Unit>) => void;
  deleteTenant: (id: string) => void;
  deleteUnit: (id: string) => void;
  deleteProperty: (id: string) => Promise<void>;
  isLoading: boolean;
  getUnitsByProperty: (propertyId: string) => Promise<Unit[]>;
  deleteCollection: (id: string) => Promise<void>;
  deleteTax: (id: string) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {

  const { token, isLoading: authLoading } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [units, setUnits] = useState<Unit[]>([]);

  const [tenants, setTenants] = useState<Tenant[]>([]);

  const [users, setUsers] = useState<User[]>([]);

  const [collections, setCollections] = useState<Collection[]>([]);

  const [taxes, setTaxes] = useState<Tax[]>([]);
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [currency, setCurrency] = useState<{ code: string; symbol: string }>({ code: 'USD', symbol: '$' });
  const [dateFormat, setDateFormat] = useState<DateFormat>('MM/DD/YYYY');

  // Currency mapping (aligned with Settings component)
  const currencies = [
    { code: 'USD', name: 'US Dollar', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'British Pound', symbol: '£' },
    { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
    { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
    { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
    { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
    { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
    { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  ];
   const formatDate = (date: Date | undefined | null): string => {
    if (!date || isNaN(date.getTime())) {
      console.warn('Invalid date passed to formatDate:', date);
      return 'Invalid Date';
    }

    const pad = (num: number) => num.toString().padStart(2, '0');
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const monthNames = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];

    switch (dateFormat) {
      case 'MM/DD/YYYY':
        return `${month}/${day}/${year}`;
      case 'DD/MM/YYYY':
        return `${day}/${month}/${year}`;
      case 'YYYY-MM-DD':
        return `${year}-${month}-${day}`;
      case 'DD MMM YYYY':
        return `${day} ${monthNames[date.getMonth()]} ${year}`;
      default:
        return `${month}/${day}/${year}`; // Fallback to MM/DD/YYYY
    }
  };

  // Added function to format monetary amounts with user's currency symbol
  // const formatCurrency = (amount: number): string => {
  //   const currencySymbol = currency.symbol || '$';
  //   return `${currencySymbol}${amount.toFixed(2)}`;
  // };
  // In AppContext (AppProvider.tsx or similar)
  const formatCurrency = (amount: number | string | null | undefined) => {
    // Convert amount to a number
    const numericAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (numericAmount == null || isNaN(numericAmount)) {
      console.warn('Invalid amount provided to formatCurrency:', amount);
      return `${currency.symbol || '₹'}0.00`; // Fallback to '₹' if symbol is missing
    }
    console.log('Formatting currency with:', {
      amount: numericAmount,
      code: currency.code,
      symbol: currency.symbol,
    });
    try {
      return numericAmount.toLocaleString('en-US', {
        style: 'currency',
        currency: currency.code || 'USD',
      });
    } catch (error) {
      console.error('Error formatting currency:', error, {
        amount: numericAmount,
        code: currency.code,
        symbol: currency.symbol,
      });
      return `${currency.symbol || '₹'}${numericAmount.toFixed(2)}`;
    }
  };

  const refreshSettings = async () => {
    try {
      const response = await api.get('/settings', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const userCurrency = response.data.currency || 'USD';
      const userDateFormat = response.data.dateFormat || 'MM/DD/YYYY';
      const currencyData = currencies.find((c) => c.code === userCurrency) || currencies[0];
      setCurrency({ code: userCurrency, symbol: currencyData.symbol });
      setDateFormat(userDateFormat)
    } catch (error: any) {
      console.error('Error refreshing settings:', error);
      toast.error('Failed to refresh user settings');
    }
  };
   const updatePropertyRent = async (propertyId: string) => {
    try {
      const response = await api.get(`/properties/${propertyId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const updatedProperty = response.data;
      setProperties((prev) =>
        prev.map((prop) =>
          prop.id === propertyId
            ? {
              ...prop,
              rent: parseFloat(updatedProperty.rent),
            }
            : prop
        )
      );
    } catch (error: any) {
      console.error('Error updating property rent:', error);
      toast.error('Failed to update property rent');
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('properties');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
      }));
      setProperties(cleaned);
      setIsLoading(false); // Show cached data immediately
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('properties', JSON.stringify(properties));
  }, [properties]);
  useEffect(() => {
    const saved = localStorage.getItem('units');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
      }));
      setUnits(cleaned); // ✅ Correct function to set units state
      setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('units', JSON.stringify(units));
  }, [units]);



  //tenants save


  useEffect(() => {
    const saved = localStorage.getItem('tenants');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        moveInDate: new Date(p.moveInDate),
        leaseEndDate: new Date(p.leaseEndDate),
      }));
      setTenants(cleaned);
      setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('tenants', JSON.stringify(tenants));
  }, [tenants]);

  //USER


  useEffect(() => {
    const saved = localStorage.getItem('users');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        moveInDate: new Date(p.moveInDate),
        leaseEndDate: new Date(p.leaseEndDate),
      }));
      setUsers(cleaned);
      setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('user', JSON.stringify(users));
  }, [users]);

  //Collections

  useEffect(() => {
    const saved = localStorage.getItem('collections');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        dueDate: new Date(p.dueDate),
        paidDate: new Date(p.paidDate),

      }));
      setCollections(cleaned);
      setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('collections', JSON.stringify(collections));
  }, [collections]);


  //TAX

  useEffect(() => {
    const saved = localStorage.getItem('taxes');
    if (saved) {
      const parsed = JSON.parse(saved);
      const cleaned = parsed.map((p: any) => ({
        ...p,
        createdAt: new Date(p.createdAt),
        dueDate: new Date(p.dueDate),
        paidDate: new Date(p.paidDate),

      }));
      setTaxes(cleaned);
      setIsLoading(false);
    }
  }, []);


  useEffect(() => {
    localStorage.setItem('taxes', JSON.stringify(taxes));
  }, [taxes]);
  //Fetch codes
  useEffect(() => {
    const saved = localStorage.getItem('currency');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure parsed is an object with the expected structure
        if (parsed && typeof parsed === 'object') {
          setCurrency(parsed); // Set the full settings object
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
    localStorage.setItem('currency', JSON.stringify(currency));
  }, [currency]);
  //Fetch codes

  useEffect(() => {
    const fetchSettings = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('No authentication token found');
        throw new Error('No authentication token found');
      }
      try {
        const response = await api.get('/settings');
        const userCurrency = response.data.currency || 'USD';
        const userDateFormat = response.data.dateFormat || 'MM/DD/YYYY';
        const currencyData = currencies.find((c) => c.code === userCurrency) || currencies[0];
        setCurrency({ code: userCurrency, symbol: currencyData.symbol });
        setDateFormat(userDateFormat); 
        setTheme(response.data.theme || 'light');
      } catch (error: any) {
        console.error('Error fetching settings:', error);

      }
    };
    const fetchProperties = async () => {
      const actualToken = token || localStorage.getItem('token');
      try {
        setIsLoading(true);
        const response = await axios.get(
          'https://wiinnova.com/pm_react_laravel/backend/public/api/properties',
          {
            headers: {
              Authorization: `Bearer ${actualToken}`,
            },
          }
        );

        const cleanData = response.data.map((prop: any) => ({
          id: prop.id.toString(),
          name: prop.name,
          address: prop.address,
          type: prop.type,
          rent: prop.rent,
          status: prop.status,
          image: prop.image || '',
          createdAt: prop.created_at ? new Date(prop.created_at) : new Date(),

        }));

        setProperties(cleanData);
        setErrorMessage(null); // Clear any previous error
      } catch (error: any) {
        // console.error('❌ Fetch error:', error);
        // setErrorMessage(
        //   error.response?.data?.message ||
        //   error.message ||
        //   'Failed to load properties. Please check your connection or token.'
        // );
      } finally {
        setIsLoading(false);
      }
    };


    const fetchUnits = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          console.error('No authentication token found');
          throw new Error('No authentication token found');
        }
        const response = await api.get('/units');
        console.log('Units API Response:', response.data);
        if (!response.data || !Array.isArray(response.data)) {
          console.error('Invalid response format:', response.data);
          throw new Error('Invalid response format');
        }
        setUnits(
          response.data.map((unit: any) => {
            console.log('Mapping unit:', unit);
            let amenities = [];
            try {
              // Handle both array and string cases
              amenities = Array.isArray(unit.amenities)
                ? unit.amenities
                : unit.amenities
                  ? JSON.parse(unit.amenities)
                  : [];
            } catch (error) {
              console.error(`Failed to parse amenities for unit ${unit.id}:`, error);
              amenities = []; // Fallback to empty array
            }
            return {
              id: unit.id.toString(),
              propertyId: unit.property_id.toString(),
              unitNumber: unit.room_no || '',
              type: unit.type || 'studio',
              rent: parseFloat(unit.rent) || 0,
              size: parseInt(unit.size) || 0,
              status: unit.status || 'available',
              description: unit.description || '',
              amenities,
              createdAt: new Date(unit.created_at),
            };
          })
        );
      } catch (err: any) {
        // console.error('Units Fetch Error:', err.response?.data || err.message);
        // toast.error(err.response?.data?.message || 'Failed to load units');
      } finally {
        setIsLoading(false);
      }
    };


    const fetchTenants = async () => {
      try {
        const response = await api.get('/tenants');
        setTenants(
          response.data.map((tenant: any) => ({
            id: tenant.id.toString(),
            name: tenant.name,
            email: tenant.email,
            phone: tenant.phone,
            propertyId: tenant.propertyId.toString(),
            unitIds: tenant.unitIds ? tenant.unitIds.map((id: number) => id.toString()) : [],
            rentAmount: parseFloat(tenant.rentAmount),
            moveInDate: new Date(tenant.moveInDate),
            leaseEndDate: new Date(tenant.leaseEndDate),
            status: tenant.status,
            avatar: tenant.avatar || 'https://images.pexels.com/photos/1043473/pexels-photo-1043473.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=1',
          }))
        );
      } catch (err: any) {
        // console.error('Tenants Fetch Error:', err.response?.data || err.message);
        // toast.error(err.response?.data?.message || 'Failed to load tenants');
      } finally {
        setIsLoading(false);
      }
    };
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const response = await api.get('/users');
        setUsers(
          response.data.users.map((user: any) => ({
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            username: user.username || '',
            role: user.role,
            createdAt: new Date(user.created_at),
            avatar: user.avatar || 'user/default.jpeg',
          }))
        );
      } catch (error: any) {
        // toast.error(error.response?.data?.message || 'Failed to load users');
      } finally {
        setIsLoading(false);
      }
    };
    const fetchCollections = async () => {
      setIsLoading(true);
      try {
        const response = await api.get('/collections');
        setCollections(
          response.data.map((col: any) => ({
            id: col.id.toString(),
            tenantId: col.tenant_id.toString(),
            propertyId: col.property_id.toString(),
            agreementId: col.agreement_id?.toString(),
            amount: parseFloat(col.amount),
            dueDate: new Date(col.due_date),
            paidDate: col.paid_date ? new Date(col.paid_date) : undefined,
            status: col.status,
            method: col.method,
            notes: col.notes,
          }))
        );
      } catch (error: any) {
        // toast.error(error.response?.data?.message || 'Failed to load collections');
      } finally {
        setIsLoading(false);
      }
    };
    const fetchTaxes = async () => {
      setIsLoading(true);
      try {
        const response = await api.get('/taxes');
        setTaxes(
          response.data.map((tax: any) => ({
            id: tax.id.toString(),
            propertyId: tax.propertyId.toString(),
            type: tax.type,
            amount: parseInt(tax.amount),
            dueDate: new Date(tax.dueDate),
            paidDate: tax.paidDate ? new Date(tax.paidDate) : undefined,
            status: tax.status,
            description: tax.description,
          }))
        );
      } catch (error: any) {
        // toast.error(error.response?.data?.message || 'Failed to load taxes');
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
    fetchProperties();
    fetchUnits();
    fetchTenants();
    fetchUsers();
    fetchCollections();
    fetchTaxes();
  }, [token]);
  useEffect(() => {
    const applyTheme = () => {

      const root = document.documentElement;
      if (theme === 'dark') {
        root.classList.add('dark');
      } else if (theme === 'auto') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        root.classList.toggle('dark', prefersDark);
      } else {
        root.classList.remove('dark');
      }
    };
    applyTheme();

    // Handle system theme changes for 'auto' mode
    if (theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const addProperty = async (property: Omit<Property, 'id' | 'createdAt'>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.post(
        '/properties',
        {
          ...property,
          user_id: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')!).id : 1,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data', // Ensure token is sent here
          },
        }
      );

      const newProperty: Property = {
        ...response.data.property,
        id: response.data.property.id.toString(),
        createdAt: new Date(response.data.property.created_at),
        image: response.data.property.image || 'properties/property.jpeg',
      };
      setProperties((prev) => [...prev, newProperty]);
      toast.success('Property created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create property');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // const updateProperty = async (id: string, updates: Partial<Property>) => {
  //   setIsLoading(true);
  //   try {
  //     const token = localStorage.getItem('token');
  //     if (!token) throw new Error('User not authenticated');

  //     const response = await api.put(
  //       `/properties/${id}`,
  //       updates,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );

  //     const updatedProperty: Property = {
  //       ...response.data.property,
  //       id: response.data.property.id.toString(),
  //       createdAt: new Date(response.data.property.created_at),
  //     };

  //     setProperties((prev) =>
  //       prev.map((prop) => (prop.id === id ? updatedProperty : prop))
  //     );

  //     toast.success('Property updated successfully');
  //   } catch (error: any) {
  //     toast.error(error.response?.data?.message || 'Failed to update property');
  //     throw error;
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const updateProperty = async (id: string, updates: Partial<Property>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      let formData;
      let config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      // Prepare the data to send
      const dataToSend = {
        name: updates.name,
        address: updates.address,
        type: updates.type,
        rent: String(updates.rent),
        status: updates.status,
      };

      if (updates.image instanceof File) {
        // If a new image file is provided, use FormData
        formData = new FormData();
        formData.append('_method', 'PUT'); // Laravel expects this for PUT with FormData
        formData.append('name', dataToSend.name || '');
        formData.append('address', dataToSend.address || '');
        formData.append('type', dataToSend.type || '');
        formData.append('rent', dataToSend.rent || '');
        formData.append('status', dataToSend.status || '');
        formData.append('image', updates.image); // Add the image file

        config.headers['Content-Type'] = 'multipart/form-data';
      } else {
        // If no new image is provided, do not include the image field
        formData = dataToSend; // Use JSON data
      }

      const response = formData instanceof FormData
        ? await api.post(`/properties/${id}`, formData, config) // Use POST with _method=PUT for file uploads
        : await api.put(`/properties/${id}`, formData, config); // Use PUT for JSON data

      const updatedProperty: Property = {
        ...response.data.property,
        id: response.data.property.id.toString(),
        createdAt: new Date(response.data.property.created_at),
      };

      setProperties((prev) =>
        prev.map((prop) => (prop.id === id ? updatedProperty : prop))
      );

      toast.success('Property updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update property');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProperty = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      await api.delete(`/properties/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProperties((prev) => prev.filter((prop) => prop.id !== id));
      toast.success('Property deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete property');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const addUnit = async (unit: Omit<Unit, 'id' | 'createdAt'>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');

      const response = await api.post(
        '/units',
        {
          property_id: unit.propertyId,
          room_no: unit.unitNumber,
          type: unit.type,
          rent: unit.rent,
          size: unit.size,
          status: unit.status,
          amenities: JSON.stringify(unit.amenities || []),
          description: unit.description,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newUnit: Unit = {
        id: response.data.unit.id.toString(),
        propertyId: response.data.unit.property_id.toString(),
        unitNumber: response.data.unit.room_no,
        type: response.data.unit.type,
        rent: parseFloat(response.data.unit.rent),
        size: parseInt(response.data.unit.size),
        status: response.data.unit.status,
        description: response.data.unit.description,
        amenities: Array.isArray(response.data.unit.amenities)
          ? response.data.unit.amenities
          : JSON.parse(response.data.unit.amenities || '[]'),
        createdAt: new Date(response.data.unit.created_at),
      };

      setUnits((prev) => [...prev, newUnit]);
      const propertyUnits = units.filter((u) => u.propertyId === unit.propertyId).concat(newUnit);
      const newTotalRent = propertyUnits.reduce((sum, u) => sum + u.rent, 0);
      setProperties((prev) =>
        prev.map((prop) =>
          prop.id === unit.propertyId ? { ...prop, rent: newTotalRent } : prop
        )
      );
      await updatePropertyRent(unit.propertyId);
      toast.success('Unit created successfully');
    } catch (err: any) {
      console.error('Add Unit Error:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to create unit');
    } finally {
      setIsLoading(false);
    }
  };

  // const updateUnit = async (id: string, updates: Partial<Unit>) => {
  //   setIsLoading(true);
  //   try {
  //     const token = localStorage.getItem('token');

  //     const response = await api.put(
  //       `/units/${id}`,
  //       {
  //         ...updates,
  //         room_no: updates.unitNumber,
  //       },
  //       {
  //         headers: { Authorization: `Bearer ${token}` },
  //       }
  //     );

  //     const updatedUnit = response.data.unit;

  //     setUnits((prev) =>
  //       prev.map((unit) =>
  //         unit.id === id
  //           ? {
  //             ...unit,
  //             ...updates,
  //             unitNumber: updatedUnit.room_no,
  //             createdAt: new Date(updatedUnit.created_at),
  //           }
  //           : unit
  //       )
  //     );

  //     toast.success('Unit updated');
  //   } catch (err: any) {
  //     toast.error(err.response?.data?.message || 'Failed to update unit');
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const updateUnit = async (id: string, updates: Partial<Unit>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.put(
        `/units/${id}`,
        {
          ...updates,
          room_no: updates.unitNumber,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedUnit = response.data.unit;

      // Update units state
      setUnits((prev) =>
        prev.map((unit) =>
          unit.id === id
            ? {
              ...unit,
              ...updates,
              unitNumber: updatedUnit.room_no,
              createdAt: new Date(updatedUnit.created_at),
            }
            : unit
        )
      );

      // If the rent was updated, update the rentAmount for associated tenants
      if (updates.rent !== undefined) {
        setTenants((prevTenants) =>
          prevTenants.map((tenant) => {
            // Check if the tenant is associated with the updated unit
            if (tenant.unitIds.includes(id)) {
              // For simplicity, assume rentAmount is the sum of all associated units' rents
              const updatedUnitIds = tenant.unitIds.map((unitId) => {
                if (unitId === id) {
                  return { ...units.find((u) => u.id === unitId), rent: parseFloat(updatedUnit.rent) };
                }
                return units.find((u) => u.id === unitId);
              });
              const newRentAmount = updatedUnitIds.reduce((sum, unit) => sum + (unit?.rent || 0), 0);

              return {
                ...tenant,
                rentAmount: newRentAmount,
              };
            }
            return tenant;
          })
        );

      }
      const propertyId = units.find((u) => u.id === id)?.propertyId;
      if (propertyId) {
        const propertyUnits = units.filter((u) => u.propertyId === propertyId);
        const newTotalRent = propertyUnits.reduce((sum, u) => sum + u.rent, 0);
        setProperties((prev) =>
          prev.map((prop) =>
            prop.id === propertyId ? { ...prop, rent: newTotalRent } : prop
          )
        );
      }
      await getUnitsByProperty(unit.propertyId);

      toast.success('Unit updated');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update unit');
    } finally {
      setIsLoading(false);
    }
  };
  const deleteUnit = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/units/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUnits((prev) => prev.filter((unit) => unit.id !== id));
      await updatePropertyRent(unit.propertyId);
      toast.success('Unit deleted');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete unit');
    } finally {
      setIsLoading(false);
    }
  };


  const addTenant = async (tenant: Omit<Tenant, 'id'>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.post('/tenants', {
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        property_id: tenant.propertyId,
        unit_ids: tenant.unitIds,
        rent_amount: tenant.rentAmount,
        move_in_date: tenant.moveInDate.toISOString().split('T')[0],
        lease_end_date: tenant.leaseEndDate.toISOString().split('T')[0],
        status: tenant.status,
        avatar: tenant.avatar,
      }, {
        headers: { Authorization: `Bearer ${token}`,'Content-Type': 'multipart/form-data' },
      });

      const newTenant: Tenant = {
        ...response.data.tenant,
        id: response.data.tenant.id.toString(),
        propertyId: response.data.tenant.propertyId.toString(),
        unitIds: response.data.tenant.unitIds.map((id: number) => id.toString()),
        rentAmount: parseFloat(response.data.tenant.rentAmount),
        moveInDate: new Date(response.data.tenant.moveInDate),
        leaseEndDate: new Date(response.data.tenant.leaseEndDate),
      };

      setTenants((prev) => [...prev, newTenant]);
      toast.success('Tenant created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create tenant');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // const updateTenant = async (id: string, updates: Partial<Tenant>) => {
  //   setIsLoading(true);
  //   try {
  //     const token = localStorage.getItem('token');
  //     if (!token) throw new Error('User not authenticated');

  //     const response = await api.put(`/tenants/${id}`, {
  //       name: updates.name,
  //       email: updates.email,
  //       phone: updates.phone,
  //       property_id: updates.propertyId,
  //       unit_ids: updates.unitIds,
  //       rent_amount: updates.rentAmount,
  //       move_in_date: updates.moveInDate?.toISOString().split('T')[0],
  //       lease_end_date: updates.leaseEndDate?.toISOString().split('T')[0],
  //       status: updates.status,
  //       avatar: updates.avatar,
  //     }, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });

  //     const updatedTenant: Tenant = {
  //       ...response.data.tenant,
  //       id: response.data.tenant.id.toString(),
  //       propertyId: response.data.tenant.propertyId.toString(),
  //       unitIds: response.data.tenant.unitIds.map((id: number) => id.toString()),
  //       rentAmount: parseFloat(response.data.tenant.rentAmount),
  //       moveInDate: new Date(response.data.tenant.moveInDate),
  //       leaseEndDate: new Date(response.data.tenant.leaseEndDate),
  //     };

  //     setTenants((prev) =>
  //       prev.map((tenant) => (tenant.id === id ? updatedTenant : tenant))
  //     );
  //     toast.success('Tenant updated successfully');
  //     // return updatedTenant; // Return the updated tenant
  //   } catch (error: any) {
  //     toast.error(error.response?.data?.message || 'Failed to update tenant');
  //     throw error;
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const updateTenant = async (id: string, updates: Partial<Tenant>) => {
  setIsLoading(true);
  try {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('User not authenticated');

    let formData: FormData | object;
    let isFormData = false;
    const dataToSend = {
      name: updates.name,
      email: updates.email,
      phone: updates.phone,
      property_id: updates.propertyId,
      unit_ids: updates.unitIds,
      rent_amount: updates.rentAmount,
      move_in_date: updates.moveInDate?.toISOString().split('T')[0],
      lease_end_date: updates.leaseEndDate?.toISOString().split('T')[0],
      status: updates.status,
    };

    if (updates.avatar instanceof File) {
      formData = new FormData();
      formData.append('_method', 'PUT'); // Spoof PUT for Laravel
      Object.entries(dataToSend).forEach(([key, value]) => {
        if (value !== undefined) {
          if (key === 'unit_ids') {
            (value as string[]).forEach((unitId, index) => {
              formData.append(`unit_ids[${index}]`, unitId);
            });
          } else {
            formData.append(key, value as string);
          }
        }
      });
      formData.append('avatar', updates.avatar);
      isFormData = true;
    } else {
      formData = dataToSend; // JSON if no file
      // Omit avatar field if not provided to avoid validation issues
    }

    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };
    if (isFormData) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }

    const response = isFormData
      ? await api.post(`/tenants/${id}`, formData, config)
      : await api.put(`/tenants/${id}`, formData, config);

    const updatedTenant: Tenant = {
      ...response.data.tenant,
      id: response.data.tenant.id.toString(),
      propertyId: response.data.tenant.propertyId.toString(),
      unitIds: response.data.tenant.unitIds.map((id: number) => id.toString()),
      rentAmount: parseFloat(response.data.tenant.rentAmount),
      moveInDate: new Date(response.data.tenant.moveInDate),
      leaseEndDate: new Date(response.data.tenant.leaseEndDate),
    };

    setTenants((prev) =>
      prev.map((tenant) => (tenant.id === id ? updatedTenant : tenant))
    );
    toast.success('Tenant updated successfully');
    
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Failed to update tenant');
    throw error;
  } finally {
    setIsLoading(false);
  }
};
  const deleteTenant = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      await api.delete(`/tenants/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTenants((prev) => prev.filter((tenant) => tenant.id !== id));
      setCollections((prev) => prev.filter((collection) => collection.tenantId !== id));
      toast.success('Tenant deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete tenant');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };


  const getUnitsByProperty = async (propertyId: string): Promise<Unit[]> => {
    try {
      const response = await api.get(`/properties/${propertyId}/units`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      return response.data.map((unit: any) => ({
        id: unit.id.toString(),
        propertyId: unit.property_id.toString(),
        unitNumber: unit.room_no,
        type: unit.type,
        rent: parseFloat(unit.rent),
        size: parseInt(unit.size),
        status: unit.status,
        description: unit.description,
        amenities: unit.amenities,
        createdAt: new Date(unit.created_at),
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load units for property');
      return [];
    }
  };


  const addUser = async (user: Omit<User, 'id' | 'createdAt'> & { password: string; password_confirmation?: string }) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.post(
        '/users',
        {
          name: user.name,
          email: user.email,
          username: user.username,
          password: user.password,
          password_confirmation: user.password_confirmation, // Add this line
          role: user.role,
          image: user.avatar,
        },
        {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data', },

        }
      );

      const newUser: User = {
        ...response.data.user,
        id: response.data.user.id.toString(),
        createdAt: new Date(response.data.user.created_at),
        avatar: response.data.user.avatar,
      };

      setUsers((prev) => [...prev, newUser]);
      toast.success('User created successfully');
    } catch (error: any) {
      // toast.error(error.response?.data?.message || 'Failed to create user');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };


  const updateUser = async (id: string, user: Partial<User> & { password?: string; password_confirmation?: string }) => {
    if (!user) {
      console.error('updateUser: No user data provided');
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      let formData: FormData | object;
      let isFormData = false;
      const dataToSend = {
        name: user.name,
        email: user.email,
        username: user.username,
        password: user.password,
        password_confirmation: user.password_confirmation,
        role: user.role,
      };

      if (user.avatar instanceof File) {
        formData = new FormData();
        formData.append('_method', 'PUT'); // Spoof PUT for Laravel
        Object.entries(dataToSend).forEach(([key, value]) => {
          if (value !== undefined) formData.append(key, value as string);
        });
        formData.append('image', user.avatar);
        isFormData = true;
      } else {
        formData = dataToSend; // JSON if no file
        // Don't include image if string—backend keeps old
      }

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      if (isFormData) {
        config.headers['Content-Type'] = 'multipart/form-data';
      }

      const response = isFormData
        ? await api.post(`/users/${id}`, formData, config)
        : await api.put(`/users/${id}`, formData, config);

      const updatedUser: User = {
        ...response.data.user,
        id: response.data.user.id.toString(),
        createdAt: new Date(response.data.user.created_at),
        avatar: response.data.user.avatar,
      };

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? updatedUser : u))
      );
      toast.success('User updated successfully');
    } catch (error: any) {
      console.error('Update user error:', error.response?.data || error.message);
      // toast.error(error.response?.data?.message || 'Failed to update user');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  const deleteUser = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      await api.delete(`/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsers((prev) => prev.filter((u) => u.id !== id));
      toast.success('User deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };


  const addCollection = async (collection: Omit<Collection, 'id'>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.post(
        '/collections',
        {
          tenant_id: collection.tenantId,
          property_id: collection.propertyId,
          agreement_id: collection.agreementId,
          amount: collection.amount,
          due_date: collection.dueDate.toISOString().split('T')[0],
          status: collection.status,
          method: collection.method || 'neft',
          notes: collection.notes,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newCollection: Collection = {
        id: response.data.collection.id.toString(),
        tenantId: response.data.collection.tenant_id.toString(),
        propertyId: response.data.collection.property_id.toString(),
        agreementId: response.data.collection.agreement_id?.toString(),
        amount: parseFloat(response.data.collection.amount),
        dueDate: new Date(response.data.collection.due_date),
        paidDate: response.data.collection.paid_date ? new Date(response.data.collection.paid_date) : undefined,
        status: response.data.collection.status,
        method: response.data.collection.method,
        notes: response.data.collection.notes,
      };

      setCollections((prev) => [...prev, newCollection]);
      toast.success('Collection created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create collection');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateCollection = async (id: string, updates: Partial<Collection>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.put(
        `/collections/${id}`,
        {
          tenant_id: updates.tenantId,
          property_id: updates.propertyId,
          agreement_id: updates.agreementId,
          amount: updates.amount,
          due_date: updates.dueDate?.toISOString().split('T')[0],
          status: updates.status,
          method: updates.method,
          notes: updates.notes,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedCollection: Collection = {
        id: response.data.collection.id.toString(),
        tenantId: response.data.collection.tenant_id.toString(),
        propertyId: response.data.collection.property_id.toString(),
        agreementId: response.data.collection.agreement_id?.toString(),
        amount: parseFloat(response.data.collection.amount),
        dueDate: new Date(response.data.collection.due_date),
        paidDate: response.data.collection.paid_date ? new Date(response.data.collection.paid_date) : undefined,
        status: response.data.collection.status,
        method: response.data.collection.method,
        notes: response.data.collection.notes,
      };

      setCollections((prev) =>
        prev.map((col) => (col.id === id ? updatedCollection : col))
      );
      toast.success('Collection updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update collection');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteCollection = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      await api.delete(`/collections/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCollections((prev) => prev.filter((col) => col.id !== id));
      toast.success('Collection deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete collection');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  const addTax = async (tax: Omit<Tax, 'id'>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      const response = await api.post(
        '/taxes',
        {
          propertyId: tax.propertyId,
          type: tax.type,
          amount: tax.amount,
          dueDate: tax.dueDate.toISOString().split('T')[0],
          status: tax.status,
          description: tax.description,
          // paymentMode: tax.paymentMode || 'neft',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const newTax: Tax = {
        id: response.data.tax.id.toString(),
        propertyId: response.data.tax.propertyId.toString(),
        type: response.data.tax.type,
        amount: parseInt(response.data.tax.amount),
        dueDate: new Date(response.data.tax.dueDate),
        paidDate: response.data.tax.paidDate ? new Date(response.data.tax.paidDate) : undefined,
        status: response.data.tax.status,
        description: response.data.tax.description,
      };

      setTaxes((prev) => [...prev, newTax]);
      toast.success('Tax created successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create tax');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateTax = async (id: string, updates: Partial<Tax>) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      // Fetch the existing tax to get all required fields
      // const existingTax = taxes.find((tax) => tax.id === id);
      const existingTax = taxes.find((tax) => String(tax.id) === String(id));
      if (!existingTax) throw new Error('Tax not found');

      const response = await api.put(
        `/taxes/${id}`,
        {
          propertyId: updates.propertyId ?? existingTax.propertyId,
          type: updates.type ?? existingTax.type,
          amount: updates.amount ?? existingTax.amount,
          dueDate: updates.dueDate?.toISOString().split('T')[0] ?? existingTax.dueDate.toISOString().split('T')[0],
          status: updates.status ?? existingTax.status,
          description: updates.description ?? existingTax.description,
          paymentMode: 'neft', // Default payment mode or fetch from existing tax if available
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedTax: Tax = {
        id: response.data.tax.id.toString(),
        propertyId: response.data.tax.propertyId.toString(),
        type: response.data.tax.type,
        amount: parseInt(response.data.tax.amount),
        dueDate: new Date(response.data.tax.dueDate),
        paidDate: response.data.tax.paidDate ? new Date(response.data.tax.paidDate) : undefined,
        status: response.data.tax.status,
        description: response.data.tax.description,
      };

      setTaxes((prev) =>
        prev.map((tax) => (tax.id === id ? updatedTax : tax))
      );
      toast.success('Tax updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update tax');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTax = async (id: string) => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('User not authenticated');

      await api.delete(`/taxes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTaxes((prev) => prev.filter((tax) => tax.id !== id));
      toast.success('Tax deleted successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete tax');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <AppContext.Provider
      value={{
        properties,
        units,
        tenants,
        users,
        collections,
        taxes,
        currency,
        theme,
        setTheme,
        formatCurrency,
        refreshSettings,
        addProperty,
        addUnit,
        addTenant,
        addUser,
        updateUser,
        deleteUser,
        addCollection,
        addTax,
        updateCollection,
        updateTax,
        updateTenant,
        updateProperty,
        deleteProperty,
        updateUnit,
        deleteTenant,
        deleteUnit,
        isLoading,
        getUnitsByProperty,
        deleteCollection,
        deleteTax,
        formatDate
      }}
    >
      {children}
    </AppContext.Provider>
  );



};