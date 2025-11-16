import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { User } from 'lucide-react';

const ProfilePage = () => {
  return (
    <PagePlaceholder 
      title="Profile Settings" 
      description="Manage your account settings and preferences"
      icon={User}
    />
  );
};

export default ProfilePage;