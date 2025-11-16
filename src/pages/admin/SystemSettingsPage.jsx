import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Settings } from 'lucide-react';

const SystemSettingsPage = () => {
  return (
    <PagePlaceholder 
      title="System Settings" 
      description="Configure system settings"
      icon={Settings}
    />
  );
};

export default SystemSettingsPage;