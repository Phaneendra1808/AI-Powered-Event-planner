import { PagePlaceholder } from '../components/ui/page-placeholder';
import { FileText } from 'lucide-react';

const TermsofServicePage = () => {
  return (
    <PagePlaceholder 
      title="Terms of Service" 
      description="Terms and conditions of use"
      icon={FileText}
    />
  );
};

export default TermsofServicePage;