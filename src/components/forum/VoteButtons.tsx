import { ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVote } from '@/hooks/useVote';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { cn } from '@/lib/utils';

interface VoteButtonsProps {
  postId: string;
  postAuthorPubkey: string;
  score: number;
  userVote?: { type: 'upvote' | 'downvote' | 'other' };
  orientation?: 'vertical' | 'horizontal';
  className?: string;
}

export function VoteButtons({
  postId,
  postAuthorPubkey,
  score,
  userVote,
  orientation = 'vertical',
  className,
}: VoteButtonsProps) {
  const { user } = useCurrentUser();
  const { mutate: vote, isPending } = useVote();

  const handleVote = (voteType: 'upvote' | 'downvote') => {
    if (!user || isPending) return;
    
    vote({
      postId,
      postAuthorPubkey,
      voteType,
    });
  };

  const isUpvoted = userVote?.type === 'upvote';
  const isDownvoted = userVote?.type === 'downvote';

  const containerClass = cn(
    'flex items-center gap-1',
    orientation === 'vertical' ? 'flex-col' : 'flex-row',
    className
  );

  return (
    <div className={containerClass}>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 w-8 p-0 hover:bg-accent',
          isUpvoted && 'text-orange-500 hover:text-orange-600'
        )}
        onClick={() => handleVote('upvote')}
        disabled={!user || isPending}
        aria-label="Upvote"
      >
        <ArrowUp className="h-5 w-5" />
      </Button>
      
      <span
        className={cn(
          'text-sm font-medium min-w-[2rem] text-center',
          score > 0 && 'text-orange-500',
          score < 0 && 'text-blue-500'
        )}
      >
        {score}
      </span>
      
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          'h-8 w-8 p-0 hover:bg-accent',
          isDownvoted && 'text-blue-500 hover:text-blue-600'
        )}
        onClick={() => handleVote('downvote')}
        disabled={!user || isPending}
        aria-label="Downvote"
      >
        <ArrowDown className="h-5 w-5" />
      </Button>
    </div>
  );
}
