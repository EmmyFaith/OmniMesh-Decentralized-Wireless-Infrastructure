import React from 'react';
import { Wifi, Server, Smartphone, Award, TrendingUp, Users } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const stats = [
    {
      name: 'Active Hotspots',
      value: '1,234',
      change: '+12%',
      icon: Server,
      color: 'bg-blue-500'
    },
    {
      name: 'Connected Devices',
      value: '45,678',
      change: '+23%',
      icon: Smartphone,
      color: 'bg-green-500'
    },
    {
      name: 'Network Coverage',
      value: '87%',
      change: '+5%',
      icon: Wifi,
      color: 'bg-purple-500'
    },
    {
      name: 'Rewards Distributed',
      value: '2.3M OMN',
      change: '+18%',
      icon: Award,
      color: 'bg-yellow-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex space-x-3">
          <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
            Add Hotspot
          </button>
          <button className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors">
            Export Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-white rounded-lg shadow p-6 card-hover">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-green-600">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-full`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Network Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <span className="text-gray-700">Data Transferred</span>
              </div>
              <span className="font-semibold">1.2 TB</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-blue-500" />
                <span className="text-gray-700">Active Users</span>
              </div>
              <span className="font-semibold">8,942</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">New hotspot registered</span>
              <span className="text-gray-500">2 mins ago</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Device connected</span>
              <span className="text-gray-500">5 mins ago</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Rewards distributed</span>
              <span className="text-gray-500">12 mins ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
