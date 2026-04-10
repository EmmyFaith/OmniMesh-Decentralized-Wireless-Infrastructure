import React from 'react';
import { Map, Wifi, Server, Users, Activity } from 'lucide-react';

export const NetworkMap: React.FC = () => {
  const networkStats = {
    totalHotspots: 1234,
    activeDevices: 45678,
    coverageArea: '87%',
    dataTransferred: '1.2 TB'
  };

  const regions = [
    {
      name: 'North America',
      hotspots: 456,
      devices: 12345,
      coverage: 92,
      status: 'excellent'
    },
    {
      name: 'Europe',
      hotspots: 378,
      devices: 15678,
      coverage: 85,
      status: 'good'
    },
    {
      name: 'Asia Pacific',
      hotspots: 289,
      devices: 9876,
      coverage: 78,
      status: 'good'
    },
    {
      name: 'Other Regions',
      hotspots: 111,
      devices: 7779,
      coverage: 65,
      status: 'developing'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-800';
      case 'good': return 'bg-blue-100 text-blue-800';
      case 'developing': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Network Map</h1>
        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2">
          <Map className="h-4 w-4" />
          <span>Full Screen</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center space-x-3">
            <Server className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Total Hotspots</p>
              <p className="text-xl font-bold text-gray-900">{networkStats.totalHotspots.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center space-x-3">
            <Wifi className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Active Devices</p>
              <p className="text-xl font-bold text-gray-900">{networkStats.activeDevices.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center space-x-3">
            <Map className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Coverage Area</p>
              <p className="text-xl font-bold text-gray-900">{networkStats.coverageArea}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center space-x-3">
            <Activity className="h-8 w-8 text-orange-600" />
            <div>
              <p className="text-sm text-gray-600">Data Transferred</p>
              <p className="text-xl font-bold text-gray-900">{networkStats.dataTransferred}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Interactive Map</h2>
          <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center">
            <div className="text-center">
              <Map className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Interactive network map visualization</p>
              <p className="text-sm text-gray-500 mt-2">Real-time hotspot locations and coverage areas</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Regional Coverage</h2>
          <div className="space-y-4">
            {regions.map((region) => (
              <div key={region.name} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{region.name}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(region.status)}`}>
                      {region.status}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Coverage</p>
                    <p className="text-lg font-bold text-gray-900">{region.coverage}%</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Server className="h-4 w-4 text-purple-500" />
                    <span className="text-gray-600">{region.hotspots} hotspots</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span className="text-gray-600">{region.devices.toLocaleString()} devices</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
