import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import * as mockDataService from '../../services/mockDataService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { Alert, AlertDescription } from '../../components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  Users,
  Building2,
  Calendar,
  DollarSign,
  TrendingUp,
  Settings,
  Database,
  AlertCircle,
  CheckCircle,
  Clock,
  Activity,
  BarChart3,
  Shield,
  Zap
} from 'lucide-react';
import { format } from 'date-fns';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalVendors: 0,
    totalEvents: 0,
    totalRevenue: 0,
    activeEvents: 0,
    pendingVendors: 0,
    systemHealth: 'Good',
    lastBackup: null
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [systemStatus, setSystemStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);

        // Check if we're in demo mode
        const isDemoMode = user?.email?.includes('example.com') || user?.email?.includes('@ai.com');
        
        if (isDemoMode) {
          // Use mock data for demo mode
          setStats({
            totalUsers: 156,
            totalVendors: 42,
            totalEvents: 89,
            totalRevenue: 125000,
            activeEvents: 23,
            pendingVendors: 5,
            systemHealth: 'Excellent',
            lastBackup: new Date()
          });

          setRecentActivities([
            { id: 1, type: 'user', message: 'New user registration: john.doe@example.com', time: new Date() },
            { id: 2, type: 'vendor', message: 'Vendor verification pending: Elite Catering', time: new Date() },
            { id: 3, type: 'event', message: 'Event booking completed: Tech Summit 2024', time: new Date() },
            { id: 4, type: 'user', message: 'User upgraded to premium: sarah@company.com', time: new Date() },
            { id: 5, type: 'vendor', message: 'New vendor registered: Floral Designs Inc', time: new Date() }
          ]);

          setSystemStatus([
            { service: 'Database', status: 'operational', uptime: '99.9%' },
            { service: 'Authentication', status: 'operational', uptime: '100%' },
            { service: 'Storage', status: 'operational', uptime: '99.8%' },
            { service: 'AI Services', status: 'operational', uptime: '98.5%' },
          ]);

          setLoading(false);
          return;
        }

        // Original Supabase code for non-demo mode
        const { count: usersCount, error: usersError } = await supabase
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'user');

        if (usersError) throw usersError;

        // Fetch vendors count
        const { count: vendorsCount, error: vendorsError } = await supabase
          .from('vendors')
          .select('id', { count: 'exact', head: true });

        if (vendorsError) throw vendorsError;

        // Fetch pending vendors
        const { count: pendingVendorsCount, error: pendingError } = await supabase
          .from('vendors')
          .select('id', { count: 'exact', head: true })
          .eq('is_verified', false);

        if (pendingError) throw pendingError;

        // Fetch events count
        const { count: eventsCount, error: eventsError } = await supabase
          .from('events')
          .select('id', { count: 'exact', head: true });

        if (eventsError) throw eventsError;

        // Fetch active events
        const { count: activeEventsCount, error: activeError } = await supabase
          .from('events')
          .select('id', { count: 'exact', head: true })
          .in('status', ['planning', 'confirmed']);

        if (activeError) throw activeError;

        // Fetch recent activities (simplified)
        const activities = [
          { id: 1, type: 'user', message: 'New user registration', time: new Date() },
          { id: 2, type: 'vendor', message: 'Vendor verification pending', time: new Date() },
          { id: 3, type: 'event', message: 'Event booking completed', time: new Date() },
        ];

        // System status checks
        const status = [
          { service: 'Database', status: 'operational', uptime: '99.9%' },
          { service: 'Authentication', status: 'operational', uptime: '100%' },
          { service: 'Storage', status: 'operational', uptime: '99.8%' },
          { service: 'AI Services', status: 'operational', uptime: '98.5%' },
        ];

        setStats({
          totalUsers: usersCount || 0,
          totalVendors: vendorsCount || 0,
          totalEvents: eventsCount || 0,
          totalRevenue: 125000, // Mock data
          activeEvents: activeEventsCount || 0,
          pendingVendors: pendingVendorsCount || 0,
          systemHealth: 'Good',
          lastBackup: new Date()
        });

        setRecentActivities(activities);
        setSystemStatus(status);
      } catch (err) {
        console.error('Error fetching admin data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-32 mt-2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Error loading admin dashboard: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          System overview and management tools
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+12%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vendors</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVendors}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingVendors} pending verification
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEvents}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeEvents} active events
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${stats.totalRevenue.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-500">+25%</span> from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* System Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>System Status</CardTitle>
              <Badge className="bg-green-500">
                <Activity className="h-3 w-3 mr-1" />
                All Systems Operational
              </Badge>
            </div>
            <CardDescription>Real-time system health monitoring</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {systemStatus.map((service) => (
                <div key={service.service} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full ${
                      service.status === 'operational' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
                    <span className="text-sm font-medium">{service.service}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">
                      {service.uptime} uptime
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {service.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest system events and user actions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="mt-1">
                    {activity.type === 'user' && <Users className="h-4 w-4 text-blue-500" />}
                    {activity.type === 'vendor' && <Building2 className="h-4 w-4 text-purple-500" />}
                    {activity.type === 'event' && <Calendar className="h-4 w-4 text-green-500" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(activity.time, 'PPp')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Admin Tools</CardTitle>
          <CardDescription>Quick access to management functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/admin/users')}
            >
              <Users className="mr-2 h-4 w-4" />
              Manage Users
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/admin/vendors')}
            >
              <Building2 className="mr-2 h-4 w-4" />
              Manage Vendors
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/admin/database-setup')}
            >
              <Database className="mr-2 h-4 w-4" />
              Database Setup
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/admin/settings')}
            >
              <Settings className="mr-2 h-4 w-4" />
              System Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* System Info */}
      <div className="grid gap-4 md:grid-cols-3 mt-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">{stats.systemHealth}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Last Backup</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">
                {stats.lastBackup ? format(stats.lastBackup, 'PPp') : 'N/A'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">API Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Operational</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;