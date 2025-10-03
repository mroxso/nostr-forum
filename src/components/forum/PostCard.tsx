import { MessageSquare, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { VoteButtons } from './VoteButtons';
import { ReputationBadge } from './ReputationBadge';
import { useAuthor } from '@/hooks/useAuthor';
import { usePostVotes } from '@/hooks/usePostVotes';
import { usePostReplies } from '@/hooks/usePostReplies';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { genUserName } from '@/lib/genUserName';
import { nip19 } from 'nostr-tools';
import type { Post } from '@/hooks/useCommunityPosts';
import { Skeleton } from '@/components/ui/skeleton';

interface PostCardProps {
  post: Post;
  showCommunity?: boolean;
}

export function PostCard({ post, showCommunity = false }: PostCardProps) {
  const { user } = useCurrentUser();
  const author = useAuthor(post.event.pubkey);
  const { data: votes } = usePostVotes(post.event.id, user?.pubkey);
  const { data: replies } = usePostReplies(post.event.id);

  const noteId = nip19.noteEncode(post.event.id);
  const displayName = author.data?.metadata?.name || genUserName(post.event.pubkey);
  const avatarUrl = author.data?.metadata?.picture;

  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor(Date.now() / 1000 - timestamp);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const replyCount = replies?.length || 0;

  return (
    <Card className="overflow-hidden">
      <div className="flex gap-3 p-4">
        <div className="flex-shrink-0">
          <VoteButtons
            postId={post.event.id}
            postAuthorPubkey={post.event.pubkey}
            score={votes?.score || 0}
            userVote={votes?.userVote}
            orientation="vertical"
          />
        </div>
        
        <div className="flex-1 min-w-0">
          <CardHeader className="p-0 mb-2">
            <Link to={`/${noteId}`} className="hover:underline">
              <h3 className="text-lg font-semibold line-clamp-2">
                {post.title || post.event.content.slice(0, 100)}
              </h3>
            </Link>
          </CardHeader>

          <CardContent className="p-0 space-y-3">
            {post.title && (
              <p className="text-sm text-muted-foreground line-clamp-3">
                {post.event.content}
              </p>
            )}

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
              <div className="flex items-center gap-2">
                <Avatar className="h-5 w-5">
                  <AvatarImage src={avatarUrl} alt={displayName} />
                  <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="font-medium">{displayName}</span>
                <ReputationBadge pubkey={post.event.pubkey} showIcon={false} className="text-xs" />
              </div>

              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{timeAgo(post.event.created_at)}</span>
              </div>

              <Link 
                to={`/${noteId}`}
                className="flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <MessageSquare className="h-3 w-3" />
                <span>{replyCount} {replyCount === 1 ? 'comment' : 'comments'}</span>
              </Link>
            </div>
          </CardContent>
        </div>
      </div>
    </Card>
  );
}

export function PostCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-3 p-4">
        <div className="flex-shrink-0 flex flex-col items-center gap-1">
          <Skeleton className="h-8 w-8" />
          <Skeleton className="h-4 w-8" />
          <Skeleton className="h-8 w-8" />
        </div>
        
        <div className="flex-1 min-w-0 space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <div className="flex gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
      </div>
    </Card>
  );
}
