import React from 'react';
import { BookOpen, Users, DollarSign, TrendingUp, Activity } from 'lucide-react';

interface StatCard {
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  value: string | number;
  label: string;
  change: string;
}

interface Activity {
  icon: React.ReactNode;
  iconBgColor: string;
  iconColor: string;
  title: string;
  description: string;
  time: string;
}

interface PopularCourse {
  name: string;
  students: number;
  price: string;
  growth: string;
}

const Dashboard: React.FC = () => {
  const statCards: StatCard[] = [
    {
      icon: <BookOpen size={24} />,
      iconBgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      value: 156,
      label: 'Total Courses',
      change: '+12%'
    },
    {
      icon: <Users size={24} />,
      iconBgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      value: '4,431',
      label: 'Active Students',
      change: '+23%'
    },
    {
      icon: <DollarSign size={24} />,
      iconBgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      value: '$12,435',
      label: 'Total Revenue',
      change: '+18%'
    },
    {
      icon: <TrendingUp size={24} />,
      iconBgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      value: '89%',
      label: 'Completion Rate',
      change: '+8%'
    }
  ];

  const recentActivities: Activity[] = [
    {
      icon: <BookOpen size={16} />,
      iconBgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      title: 'New course published',
      description: 'React Native - The Practical Guide',
      time: '2 hours ago'
    },
    {
      icon: <Users size={16} />,
      iconBgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      title: '50 new students enrolled',
      description: 'Machine Learning A-Z course',
      time: '5 hours ago'
    },
    {
      icon: <DollarSign size={16} />,
      iconBgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      title: 'Revenue milestone reached',
      description: 'Monthly revenue exceeded $10k',
      time: '1 day ago'
    }
  ];

  const popularCourses: PopularCourse[] = [
    {
      name: 'Complete Web Development',
      students: 1234,
      price: '$89.99',
      growth: '+15%'
    },
    {
      name: 'Machine Learning A-Z',
      students: 2341,
      price: '$99.99',
      growth: '+23%'
    },
    {
      name: 'React Native Guide',
      students: 856,
      price: '$79.99',
      growth: '+8%'
    }
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's what's happening in your LMS.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 ${stat.iconBgColor} rounded-lg`}>
                <div className={stat.iconColor}>{stat.icon}</div>
              </div>
              <span className="text-sm text-green-600 font-medium">{stat.change}</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            <p className="text-sm text-gray-600 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activities</h2>
            <Activity className="text-gray-400" size={20} />
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className={`flex items-start gap-3 ${index < recentActivities.length - 1 ? 'pb-4 border-b border-gray-100' : ''}`}>
                <div className={`p-2 ${activity.iconBgColor} rounded-lg`}>
                  <div className={activity.iconColor}>{activity.icon}</div>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                  <p className="text-xs text-gray-500">{activity.description}</p>
                  <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Popular Courses</h2>
          <div className="space-y-4">
            {popularCourses.map((course, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{course.name}</p>
                  <p className="text-sm text-gray-500">{course.students.toLocaleString()} students</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{course.price}</p>
                  <p className="text-sm text-green-600">{course.growth}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;