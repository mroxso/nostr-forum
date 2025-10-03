import { Award, TrendingUp, TrendingDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useUserReputation } from '@/hooks/useUserReputation';
import { cn } from '@/lib/utils';

interface ReputationBadgeProps {
  pubkey: string;
  className?: string;
  showIcon?: boolean;
}

export function ReputationBadge({ pubkey, className, showIcon = true }: ReputationBadgeProps) {
  const { data: reputation, isLoading } = useUserReputation(pubkey);

  if (isLoading || !reputation) {
    return null;
  }

  const score = reputation.reputation;
  const variant = score > 0 ? 'default' : score < 0 ? 'destructive' : 'secondary';

  const getReputationLevel = (score: number) => {
    if (score >= 1000) return 'Legendary';
    if (score >= 500) return 'Elite';
    if (score >= 100) return 'Expert';
    if (score >= 50) return 'Advanced';
    if (score >= 10) return 'Active';
    if (score > 0) return 'New';
    return 'Low';
  };

  const level = getReputationLevel(score);
  const Icon = score > 0 ? TrendingUp : score < 0 ? TrendingDown : Award;

  return (
    <Badge variant={variant} className={cn('gap-1', className)}>
      {showIcon && <Icon className="h-3 w-3" />}
      <span>{score.toLocaleString()}</span>
      <span className="text-xs opacity-75">{level}</span>
    </Badge>
  );
}
