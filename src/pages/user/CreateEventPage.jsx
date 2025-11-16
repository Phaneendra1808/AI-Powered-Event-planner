import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Calendar } from 'lucide-react';

const CreateEventPage = () => {
  return (
    <PagePlaceholder 
      title="Create Event" 
      description="Create a new event with AI assistance"
      icon={Calendar}
    />
  );
};

export default CreateEventPage;