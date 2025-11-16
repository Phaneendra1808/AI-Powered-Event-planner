import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Search } from 'lucide-react';

const FindVendorsPage = () => {
  return (
    <PagePlaceholder 
      title="Find Vendors" 
      description="Search and connect with vendors"
      icon={Search}
    />
  );
};

export default FindVendorsPage;