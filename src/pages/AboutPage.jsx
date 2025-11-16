import { PagePlaceholder } from '../components/ui/page-placeholder';
import { Info } from 'lucide-react';

const AboutUsPage = () => {
  return (
    <PagePlaceholder 
      title="About Us" 
      description="Learn more about AI Event Planner"
      icon={Info}
    />
  );
};

export default AboutUsPage;