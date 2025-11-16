import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Calendar } from 'lucide-react';

const ManageEventsPage = () => {
  return (
    <PagePlaceholder 
      title="Manage Events" 
      description="Event administration panel"
      icon={Calendar}
    />
  );
};

export default ManageEventsPage;