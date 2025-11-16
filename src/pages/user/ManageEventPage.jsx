import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Settings } from 'lucide-react';

const ManageEventPage = () => {
  return (
    <PagePlaceholder 
      title="Manage Event" 
      description="Manage your event details and settings"
      icon={Settings}
    />
  );
};

export default ManageEventPage;