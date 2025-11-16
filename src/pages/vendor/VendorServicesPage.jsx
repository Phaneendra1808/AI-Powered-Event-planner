import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Package } from 'lucide-react';

const ServicesPage = () => {
  return (
    <PagePlaceholder 
      title="Services" 
      description="Manage your service offerings"
      icon={Package}
    />
  );
};

export default ServicesPage;