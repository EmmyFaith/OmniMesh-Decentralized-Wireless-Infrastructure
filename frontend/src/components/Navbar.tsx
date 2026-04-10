import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Wifi, Map, Award, Server, Smartphone, Home } from 'lucide-react';

export const Navbar: React.FC = () => {
  const location = useLocation();
  
  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Hotspots', href: '/hotspots', icon: Server },
    { name: 'Devices', href: '/devices', icon: Smartphone },
    { name: 'Rewards', href: '/rewards', icon: Award },
    { name: 'Network Map', href: '/network', icon: Map },
  ];

  return (
    <nav className="bg-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-2">
            <Wifi className="h-8 w-8 text-purple-600" />
            <span className="text-2xl font-bold text-gray-800">OmniMesh</span>
          </div>
          
          <div className="hidden md:flex space-x-8">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    location.pathname === item.href
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              Connect Wallet
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
