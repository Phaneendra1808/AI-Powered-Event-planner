import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Database } from 'lucide-react';

const DatabaseSetupPage = () => {
  return (
    <PagePlaceholder 
      title="Database Setup" 
      description="Database configuration and setup"
      icon={Database}
    />
  );
};

export default DatabaseSetupPage;