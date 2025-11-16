import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { Star } from 'lucide-react';

const ReviewsPage = () => {
  return (
    <PagePlaceholder 
      title="Reviews" 
      description="View customer reviews and feedback"
      icon={Star}
    />
  );
};

export default ReviewsPage;