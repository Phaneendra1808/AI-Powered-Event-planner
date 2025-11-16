import { PagePlaceholder } from '../../components/ui/page-placeholder';
import { DollarSign } from 'lucide-react';

const BudgetPlannerPage = () => {
  return (
    <PagePlaceholder 
      title="Budget Planner" 
      description="Plan and track your event budget"
      icon={DollarSign}
    />
  );
};

export default BudgetPlannerPage;