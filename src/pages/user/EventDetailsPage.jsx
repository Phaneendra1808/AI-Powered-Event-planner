import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Calendar } from 'lucide-react';

const EventDetailsPage = () => {
  return (
    <PagePlaceholder 
      title="Event Details" 
      description="View and manage event information"
      icon={Calendar}
    />
  );
};

export default EventDetailsPage;