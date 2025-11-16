import { PagePlaceholder } from '../components/ui/page-placeholder';
import { Shield } from 'lucide-react';

const PrivacyPolicyPage = () => {
  return (
    <PagePlaceholder 
      title="Privacy Policy" 
      description="Our privacy policy and data protection"
      icon={Shield}
    />
  );
};

export default PrivacyPolicyPage;