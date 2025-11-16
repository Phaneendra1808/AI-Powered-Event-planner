import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Users } from 'lucide-react';

const GuestManagementPage = () => {
  return (
    <PagePlaceholder 
      title="Guest Management" 
      description="Manage your guest list and RSVPs"
      icon={Users}
    />
  );
};

export default GuestManagementPage;