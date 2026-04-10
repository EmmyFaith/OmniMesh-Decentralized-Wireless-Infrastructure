import React from 'react';
import { Server, MapPin, Signal, Plus, Settings } from 'lucide-react';

export const Hotspots: React.FC = () => {
  const hotspots = [
    {
      id: '1',
      name: 'Home Hotspot Alpha',
      location: 'San Francisco, CA',
      status: 'active',
      devices: 23,
      rewards: 145.50,
      signal: 'excellent'
    },
    {
      id: '2',
      name: 'Office Hub Beta',
      location: 'New York, NY',
      status: 'active',
      devices: 45,
      rewards: 287.25,
      signal: 'good'
    },
    {
      id: '3',
      name: 'Community Node Gamma',
      location: 'Austin, TX',
      status: 'maintenance',
      devices: 12,
      rewards: 78.30,
      signal: 'fair'
    }
  ];

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      case 'offline': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">My Hotspots</h1>
        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Add Hotspot</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {hotspots.map((hotspot) => (
          <div key={hotspot.id} className="bg-white rounded-lg shadow-lg p-6 card-hover">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-3">
                <Server className="h-8 w-8 text-purple-600" />
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{hotspot.name}</h3>
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <MapPin className="h-4 w-4" />
                    <span>{hotspot.location}</span>
                  </div>
                </div>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <Settings className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(hotspot.status)}`}>
                  {hotspot.status}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Connected Devices</span>
                <span className="font-semibold">{hotspot.devices}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Signal Strength</span>
                <div className="flex items-center space-x-1">
                  <Signal className={`h-4 w-4 ${getSignalColor(hotspot.signal)}`} />
                  <span className="text-sm font-medium capitalize">{hotspot.signal}</span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Monthly Rewards</span>
                <span className="font-semibold text-purple-600">{hotspot.rewards} OMN</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <button className="w-full bg-purple-50 text-purple-600 py-2 rounded-lg hover:bg-purple-100 transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
