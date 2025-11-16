import { PagePlaceholder } from '../components/ui/page-placeholder';
import { Mail } from 'lucide-react';

const ContactUsPage = () => {
  return (
    <PagePlaceholder 
      title="Contact Us" 
      description="Get in touch with our team"
      icon={Mail}
    />
  );
};

export default ContactUsPage;