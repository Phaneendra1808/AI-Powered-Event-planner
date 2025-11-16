import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Plus } from 'lucide-react';

const AddServicePage = () => {
  return (
    <PagePlaceholder 
      title="Add Service" 
      description="Add a new service to your portfolio"
      icon={Plus}
    />
  );
};

export default AddServicePage;