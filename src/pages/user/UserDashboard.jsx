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
import { 
  Calendar, 
  Users, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  Plus, 
  ArrowRight,
  TrendingUp,
  AlertCircle,
  BarChart3,
  CalendarDays
} from 'lucide-react';
import { format } from 'date-fns';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalEvents: 0,
    upcomingEvents: 0,
    completedEvents: 0,
    pendingTasks: 0
  });
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);

        if (!user) return;

        // Check if we're in demo mode
        const isDemoMode = user.email?.includes('example.com') || user.email?.includes('@ai.com');
        
        if (isDemoMode) {
          // Use mock data for demo mode
          const mockEvents = [
            {
              id: 1,
              title: 'Annual Company Conference',
              start_date: '2024-03-15',
              end_date: '2024-03-17',
              location: 'San Francisco Convention Center',
              status: 'planning',
              budget: 50000,
              guest_count: 200,
              description: 'Our annual tech conference bringing together industry leaders'
            },
            {
              id: 2,
              title: 'Summer Team Building',
              start_date: '2024-06-20',
              end_date: '2024-06-21',
              location: 'Lake Tahoe Resort',
              status: 'confirmed',
              budget: 15000,
              guest_count: 50,
              description: 'Team building retreat for company employees'
            },
            {
              id: 3,
              title: 'Product Launch Event',
              start_date: '2024-04-10',
              end_date: '2024-04-10',
              location: 'Downtown Event Space',
              status: 'completed',
              budget: 25000,
              guest_count: 150,
              description: 'Launching our newest product line'
            }
          ];
          
          const mockTasks = [
            { id: 1, title: 'Send invitations', status: 'pending', due_date: '2024-03-01' },
            { id: 2, title: 'Book catering', status: 'completed', due_date: '2024-02-15' },
            { id: 3, title: 'Confirm venue', status: 'pending', due_date: '2024-02-20' }
          ];
          
          const now = new Date();
          const upcoming = mockEvents.filter(event => new Date(event.start_date) > now && event.status !== 'cancelled');
          const completed = mockEvents.filter(event => event.status === 'completed');
          const pending = mockTasks.filter(task => task.status === 'pending');
          
          setStats({
            totalEvents: mockEvents.length,
            upcomingEvents: upcoming.length,
            completedEvents: completed.length,
            pendingTasks: pending.length
          });
          
          setEvents(mockEvents.slice(0, 5));
          setTasks(mockTasks.slice(0, 5));
          
          setLoading(false);
          return;
        }

        // Original Supabase code for non-demo mode
        const { data: eventsData, error: eventsError } = await supabase
          .from('events')
          .select('*')
          .eq('user_id', user.id)
          .order('start_date', { ascending: true });

        if (eventsError) throw eventsError;

        // Calculate event statistics
        const now = new Date();
        const upcoming = eventsData?.filter(event => new Date(event.start_date) > now && event.status !== 'cancelled') || [];
        const completed = eventsData?.filter(event => event.status === 'completed') || [];

        // Fetch pending tasks
        const { data: tasksData, error: tasksError } = await supabase
          .from('event_tasks')
          .select('*, events(title)')
          .in('status', ['pending', 'in_progress'])
          .eq('assigned_to', user.id)
          .order('due_date', { ascending: true });

        if (tasksError) throw tasksError;

        setStats({
          totalEvents: eventsData?.length || 0,
          upcomingEvents: upcoming.length,
          completedEvents: completed.length,
          pendingTasks: tasksData?.length || 0
        });

        setEvents(upcoming.slice(0, 3));
        setTasks(tasksData?.slice(0, 5) || []);
      } catch (err) {
        console.error('Error fetching user data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  const handleCreateEvent = () => {
    navigate('/events/create');
  };

  const handleViewEvent = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const handleCompleteTask = async (taskId) => {
    try {
      const { error } = await supabase
        .from('event_tasks')
        .update({ status: 'completed' })
        .eq('id', taskId);

      if (error) throw error;

      setTasks(tasks.filter(task => task.id !== taskId));
      setStats(prev => ({
        ...prev,
        pendingTasks: prev.pendingTasks - 1
      }));
    } catch (err) {
      console.error('Error completing task:', err);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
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
            Error loading dashboard: {error}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back!</h1>
        <p className="text-muted-foreground">
          Here's an overview of your event planning activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEvents}</div>
            <p className="text-xs text-muted-foreground">
              All time events created
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingEvents}</div>
            <p className="text-xs text-muted-foreground">
              Events in the future
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Events</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedEvents}</div>
            <p className="text-xs text-muted-foreground">
              Successfully completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingTasks}</div>
            <p className="text-xs text-muted-foreground">
              Tasks to complete
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Upcoming Events</CardTitle>
              <Button size="sm" onClick={handleCreateEvent}>
                <Plus className="h-4 w-4 mr-1" />
                New Event
              </Button>
            </div>
            <CardDescription>Your next scheduled events</CardDescription>
          </CardHeader>
          <CardContent>
            {events.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">No upcoming events</p>
                <Button onClick={handleCreateEvent}>
                  Create Your First Event
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer transition-colors"
                    onClick={() => handleViewEvent(event.id)}
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold">{event.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(event.start_date), 'PPP')}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {event.event_type}
                        </Badge>
                        {event.status === 'confirmed' && (
                          <Badge className="text-xs bg-green-500">
                            Confirmed
                          </Badge>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Pending Tasks</CardTitle>
            <CardDescription>Tasks that need your attention</CardDescription>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">All tasks completed!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-start justify-between p-3 rounded-lg border"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-sm">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {task.events?.title}
                      </p>
                      {task.due_date && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Due: {format(new Date(task.due_date), 'PPP')}
                        </p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleCompleteTask(task.id)}
                    >
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/events/create')}
            >
              <Calendar className="mr-2 h-4 w-4" />
              Create Event
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/vendors/search')}
            >
              <Users className="mr-2 h-4 w-4" />
              Find Vendors
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/events')}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              View All Events
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/profile')}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserDashboard;