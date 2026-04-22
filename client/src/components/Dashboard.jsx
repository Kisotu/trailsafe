import { useUser } from '@clerk/clerk-react';
import { BarChart, Users, MapPin, Activity, TrendingUp } from 'lucide-react';
import MyMap from './Map';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState } from 'react';
import { fetchPins } from '../api';

const Dashboard = () => {
  const { user } = useUser();
  const [stats, setStats] = useState({
    totalPins: 0,
    userPins: 0,
    difficultTrails: 0
  });

  useEffect(() => {
    const getStats = async () => {
      try {
        const result = await fetchPins();
        const pins = result.data;
        const userEmail = user?.primaryEmailAddress?.emailAddress || user?.id;

        setStats({
          totalPins: pins.length,
          userPins: pins.filter(p => p.addedBy === userEmail).length,
          difficultTrails: pins.filter(p => p.difficulty === 'Difficult').length
        });
      } catch (err) {
        console.error(err);
      }
    };
    getStats();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Welcome back, {user?.firstName || 'Hiker'}!
        </h1>
        <p className="text-slate-500 mt-1">Here&apos;s what&apos;s happening on the trails today.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-10">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Community Pins</CardTitle>
            <MapPin className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPins}</div>
            <p className="text-xs text-slate-400 mt-1">+12% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Your Contributions</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.userPins}</div>
            <p className="text-xs text-slate-400 mt-1">Keep sharing your experiences!</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Challenging Trails</CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.difficultTrails}</div>
            <p className="text-xs text-slate-400 mt-1">Marked as difficult by experts</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 text-center flex-1">Trail Explorer</h2>
        </div>
        <MyMap />
      </div>
    </div>
  );
};

export default Dashboard;
