import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Calendar } from 'lucide-react';

const EventsPage = () => {
  return (
    <PagePlaceholder 
      title="Browse Events" 
      description="Discover and explore upcoming events"
      icon={Calendar}
    />
  );
};

export default EventsPage;