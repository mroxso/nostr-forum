import { Clock, CornerDownRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { VoteButtons } from './VoteButtons';
import { ReputationBadge } from './ReputationBadge';
import { NoteContent } from '@/components/NoteContent';
import { useAuthor } from '@/hooks/useAuthor';
import { usePostVotes } from '@/hooks/usePostVotes';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { genUserName } from '@/lib/genUserName';
import { cn } from '@/lib/utils';
import type { Reply } from '@/hooks/usePostReplies';

interface ReplyItemProps {
  reply: Reply;
  onReply?: (replyId: string, authorPubkey: string) => void;
}

export function ReplyItem({ reply, onReply }: ReplyItemProps) {
  const { user } = useCurrentUser();
  const author = useAuthor(reply.event.pubkey);
  const { data: votes } = usePostVotes(reply.event.id, user?.pubkey);

  const displayName = author.data?.metadata?.name || genUserName(reply.event.pubkey);
  const avatarUrl = author.data?.metadata?.picture;

  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor(Date.now() / 1000 - timestamp);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const indentLevel = Math.min(reply.depth, 5);

  return (
    <div
      className={cn('transition-all', indentLevel > 0 && 'ml-6 border-l-2 border-muted pl-4')}
      style={{ marginLeft: indentLevel > 0 ? `${indentLevel * 1}rem` : undefined }}
    >
      <Card className="mb-3">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <div className="flex-shrink-0">
              <VoteButtons
                postId={reply.event.id}
                postAuthorPubkey={reply.event.pubkey}
                score={votes?.score || 0}
                userVote={votes?.userVote}
                orientation="vertical"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{displayName}</span>
                <ReputationBadge pubkey={reply.event.pubkey} showIcon={false} className="text-xs" />
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{timeAgo(reply.event.created_at)}</span>
                </div>
              </div>

              <div className="text-sm whitespace-pre-wrap break-words">
                <NoteContent event={reply.event} />
              </div>

              {onReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onReply(reply.event.id, reply.event.pubkey)}
                >
                  <CornerDownRight className="h-3 w-3 mr-1" />
                  Reply
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
