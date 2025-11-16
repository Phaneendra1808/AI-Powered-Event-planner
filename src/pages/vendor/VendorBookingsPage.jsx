import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Calendar } from 'lucide-react';

const BookingsPage = () => {
  return (
    <PagePlaceholder 
      title="Bookings" 
      description="View and manage your bookings"
      icon={Calendar}
    />
  );
};

export default BookingsPage;