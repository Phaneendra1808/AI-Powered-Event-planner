import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Button } from './button';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function PagePlaceholder({ title, description, icon: Icon }) {
  const navigate = useNavigate();
  
  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            {Icon && <Icon className="h-8 w-8 text-primary" />}
          </div>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description || 'This page is being updated with new components.'}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            We're currently migrating this page to our new design system. 
            Please check back soon or use the navigation to explore other sections.
          </p>
          <div className="mt-6 flex gap-4">
            <Button onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
            <Button variant="outline" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
