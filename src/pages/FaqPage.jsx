import { PagePlaceholder } from '../components/ui/page-placeholder';
import { HelpCircle } from 'lucide-react';

const FAQPage = () => {
  return (
    <PagePlaceholder 
      title="FAQ" 
      description="Frequently asked questions"
      icon={HelpCircle}
    />
  );
};

export default FAQPage;