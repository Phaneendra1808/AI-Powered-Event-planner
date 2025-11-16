import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Users } from 'lucide-react';

const ManageUsersPage = () => {
  return (
    <PagePlaceholder 
      title="Manage Users" 
      description="User administration panel"
      icon={Users}
    />
  );
};

export default ManageUsersPage;