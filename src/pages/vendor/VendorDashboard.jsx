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
  Building2,
  Calendar,
  DollarSign,
  Star,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Package,
  MessageSquare
} from 'lucide-react';
import { format } from 'date-fns';

const VendorDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vendorData, setVendorData] = useState(null);
  const [stats, setStats] = useState({
    totalServices: 0,
    totalBookings: 0,
    pendingBookings: 0,
    avgRating: 0
  });
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchVendorData = async () => {
      try {
        setLoading(true);

        if (!user) return;

        // Check if we're in demo mode
        const isDemoMode = user.email?.includes('example.com') || user.email?.includes('@ai.com');
        
        if (isDemoMode) {
          // Use mock data for demo mode
          let vendorProfile = mockDataService.getVendorByUserId(user.id);
          
          if (!vendorProfile) {
            // Create a mock vendor profile
            vendorProfile = {
              id: `vendor-${user.id}`,
              user_id: user.id,
              company_name: 'Elite Event Services',
              vendor_type: 'Full Service',
              description: 'Premium event planning and coordination services',
              contact_email: user.email,
              contact_phone: '555-0123',
              address: '123 Business Ave, San Francisco, CA',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              is_verified: true,
              rating: 4.8
            };
            mockDataService.createVendor(vendorProfile);
          }
          
          setVendorData(vendorProfile);
          
          // Set mock stats
          setStats({
            totalServices: 5,
            totalBookings: 12,
            pendingBookings: 3,
            avgRating: 4.8
          });
          
          // Set mock bookings
          setBookings([
            {
              id: 1,
              events: { title: 'Corporate Annual Meeting', start_date: '2024-02-15' },
              service_name: 'Event Planning',
              booking_date: '2024-01-10',
              status: 'confirmed',
              total_cost: 5000
            },
            {
              id: 2,
              events: { title: 'Tech Conference 2024', start_date: '2024-03-20' },
              service_name: 'AV Equipment',
              booking_date: '2024-02-01',
              status: 'requested',
              total_cost: 3500
            },
            {
              id: 3,
              events: { title: 'Summer Wedding', start_date: '2024-06-15' },
              service_name: 'Full Service',
              booking_date: '2024-02-05',
              status: 'requested',
              total_cost: 15000
            }
          ]);
          
          // Set mock reviews
          setReviews([
            {
              id: 1,
              rating: 5,
              comment: 'Excellent service! Very professional and organized.',
              created_at: '2024-01-15',
              profiles: { first_name: 'John', last_name: 'Doe' }
            },
            {
              id: 2,
              rating: 4,
              comment: 'Great experience overall. Would recommend!',
              created_at: '2024-01-10',
              profiles: { first_name: 'Jane', last_name: 'Smith' }
            }
          ]);
          
          setLoading(false);
          return;
        }

        // Original Supabase code for non-demo mode
        const { data: vendorProfile, error: vendorError } = await supabase
          .from('vendors')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (vendorError) {
          if (vendorError.code === 'PGRST116') {
            // Create a vendor profile if it doesn't exist
            const { data: newVendor, error: createError } = await supabase
              .from('vendors')
              .insert([
                {
                  user_id: user.id,
                  company_name: 'New Vendor',
                  vendor_type: 'General',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                  is_verified: false
                }
              ])
              .select()
              .single();

            if (createError) {
              throw createError;
            }

            setVendorData(newVendor);
          } else {
            throw vendorError;
          }
        } else {
          setVendorData(vendorProfile);
        }

        if (vendorProfile) {
          // Fetch vendor services
          const { data: servicesData, error: servicesError } = await supabase
            .from('vendor_services')
            .select('*')
            .eq('vendor_id', vendorProfile.id);

          if (servicesError) throw servicesError;

          // Fetch bookings
          const { data: bookingsData, error: bookingsError } = await supabase
            .from('event_vendor_bookings')
            .select('*, events(title, start_date)')
            .eq('vendor_id', vendorProfile.id)
            .order('booking_date', { ascending: true });

          if (bookingsError) throw bookingsError;

          const pendingBookings = bookingsData?.filter(booking => booking.status === 'requested') || [];

          // Fetch reviews
          const { data: reviewsData, error: reviewsError } = await supabase
            .from('vendor_reviews')
            .select('*, profiles(first_name, last_name)')
            .eq('vendor_id', vendorProfile.id)
            .order('created_at', { ascending: false })
            .limit(5);

          if (reviewsError) throw reviewsError;

          // Calculate average rating
          const avgRating = reviewsData?.length > 0
            ? reviewsData.reduce((sum, review) => sum + review.rating, 0) / reviewsData.length
            : 0;

          setStats({
            totalServices: servicesData?.length || 0,
            totalBookings: bookingsData?.length || 0,
            pendingBookings: pendingBookings.length,
            avgRating: avgRating.toFixed(1)
          });

          setBookings(bookingsData?.slice(0, 5) || []);
          setReviews(reviewsData || []);
        }
      } catch (err) {
        console.error('Error fetching vendor data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [user]);

  const handleAcceptBooking = async (bookingId) => {
    try {
      const { error } = await supabase
        .from('event_vendor_bookings')
        .update({ 
          status: 'confirmed',
          updated_at: new Date().toISOString()
        })
        .eq('id', bookingId);

      if (error) throw error;

      setBookings(bookings.map(booking => 
        booking.id === bookingId 
          ? { ...booking, status: 'confirmed' }
          : booking
      ));
      
      setStats(prev => ({
        ...prev,
        pendingBookings: prev.pendingBookings - 1
      }));
    } catch (err) {
      console.error('Error accepting booking:', err);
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Vendor Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {vendorData?.company_name || 'Vendor'}
            </p>
          </div>
          {vendorData && !vendorData.is_verified && (
            <Badge variant="secondary" className="h-fit">
              <AlertCircle className="h-3 w-3 mr-1" />
              Pending Verification
            </Badge>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Services</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalServices}</div>
            <p className="text-xs text-muted-foreground">
              Active service offerings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBookings}</div>
            <p className="text-xs text-muted-foreground">
              All time bookings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingBookings}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.avgRating > 0 ? stats.avgRating : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">
              Based on customer reviews
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="bookings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="bookings">Recent Bookings</TabsTrigger>
          <TabsTrigger value="reviews">Customer Reviews</TabsTrigger>
        </TabsList>

        <TabsContent value="bookings" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Bookings</CardTitle>
                <Button size="sm" onClick={() => navigate('/vendor/bookings')}>
                  View All
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              <CardDescription>Your latest booking requests and confirmed events</CardDescription>
            </CardHeader>
            <CardContent>
              {bookings.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No bookings yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div className="flex-1">
                        <h4 className="font-semibold">{booking.events?.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {booking.events?.start_date && 
                            format(new Date(booking.events.start_date), 'PPP')}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge 
                            variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                            className="text-xs"
                          >
                            {booking.status}
                          </Badge>
                        </div>
                      </div>
                      {booking.status === 'requested' && (
                        <Button
                          size="sm"
                          onClick={() => handleAcceptBooking(booking.id)}
                        >
                          Accept
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Customer Reviews</CardTitle>
                <Button size="sm" onClick={() => navigate('/vendor/reviews')}>
                  View All
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
              <CardDescription>Recent feedback from your customers</CardDescription>
            </CardHeader>
            <CardContent>
              {reviews.length === 0 ? (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No reviews yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b last:border-0 pb-4 last:pb-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-sm">
                              {review.profiles?.first_name} {review.profiles?.last_name}
                            </p>
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < review.rating
                                      ? 'fill-primary text-primary'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {review.review_text}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {format(new Date(review.created_at), 'PPP')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Manage your vendor profile and services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/vendor/services/add')}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/vendor/profile')}
            >
              <Building2 className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/vendor/services')}
            >
              <Package className="mr-2 h-4 w-4" />
              Manage Services
            </Button>
            <Button
              variant="outline"
              className="justify-start"
              onClick={() => navigate('/vendor/bookings')}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              View Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VendorDashboard;