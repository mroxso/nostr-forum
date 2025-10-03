import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { nip19 as nip19Tools } from 'nostr-tools';
import { ArrowLeft, Clock, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { VoteButtons } from '@/components/forum/VoteButtons';
import { ReputationBadge } from '@/components/forum/ReputationBadge';
import { ReplyItem } from '@/components/forum/ReplyItem';
import { PostEditor } from '@/components/forum/PostEditor';
import { NoteContent } from '@/components/NoteContent';
import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import { usePostVotes } from '@/hooks/usePostVotes';
import { usePostReplies } from '@/hooks/usePostReplies';
import { useAuthor } from '@/hooks/useAuthor';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { genUserName } from '@/lib/genUserName';
import type { NostrEvent } from '@nostrify/nostrify';

export function PostPage() {
  const { noteId, nip19 } = useParams<{ noteId?: string; nip19?: string }>();
  const navigate = useNavigate();
  const { nostr } = useNostr();
  const { user } = useCurrentUser();
  const [showReplyEditor, setShowReplyEditor] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{ id: string; author: string } | null>(null);

  const identifier = noteId || nip19;
  let postId = '';
  try {
    if (identifier) {
      const decoded = nip19Tools.decode(identifier);
      if (decoded.type === 'note' || decoded.type === 'nevent') {
        postId = decoded.type === 'note' ? decoded.data : decoded.data.id;
      }
    }
  } catch (error) {
    console.error('Failed to decode note ID:', error);
  }

  const { data: post, isLoading: isLoadingPost } = useQuery({
    queryKey: ['post', postId],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(3000)]);
      const events = await nostr.query([{ ids: [postId] }], { signal });
      return events[0] as NostrEvent | undefined;
    },
    enabled: !!postId,
  });

  const { data: votes } = usePostVotes(postId, user?.pubkey);
  const { data: replies, isLoading: isLoadingReplies } = usePostReplies(postId);
  const author = useAuthor(post?.pubkey || '');

  const displayName = author.data?.metadata?.name || genUserName(post?.pubkey || '');
  const avatarUrl = author.data?.metadata?.picture;
  const title = post?.tags.find(([name]) => name === 'title')?.[1];

  // Extract community info from post
  const communityAddress = post?.tags.find(([name]) => name === 'A')?.[1];
  let communityPubkey = '';
  let communityId = '';

  if (communityAddress) {
    const parts = communityAddress.split(':');
    if (parts.length === 3 && parts[0] === '34550') {
      communityPubkey = parts[1];
      communityId = parts[2];
    }
  }

  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor(Date.now() / 1000 - timestamp);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  const handleReply = (replyId?: string, authorPubkey?: string) => {
    if (replyId && authorPubkey) {
      setReplyingTo({ id: replyId, author: authorPubkey });
    } else {
      setReplyingTo(null);
    }
    setShowReplyEditor(true);
  };

  if (!postId) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Invalid post ID</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoadingPost) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-4 w-1/2" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Post not found</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-4">
          {/* Back Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          {/* Post */}
          <Card>
            <CardContent className="p-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <VoteButtons
                    postId={post.id}
                    postAuthorPubkey={post.pubkey}
                    score={votes?.score || 0}
                    userVote={votes?.userVote}
                    orientation="vertical"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-4">
                  {/* Title */}
                  {title && (
                    <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>
                  )}

                  {/* Author Info */}
                  <div className="flex items-center gap-3 text-sm">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={avatarUrl} alt={displayName} />
                      <AvatarFallback>{displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{displayName}</span>
                    <ReputationBadge pubkey={post.pubkey} showIcon={false} />
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{timeAgo(post.created_at)}</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-base whitespace-pre-wrap break-words">
                    <NoteContent event={post} />
                  </div>

                  {/* Reply Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleReply()}
                    className="gap-2"
                  >
                    <MessageSquare className="h-4 w-4" />
                    Reply
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reply Editor */}
          {showReplyEditor && communityPubkey && communityId && (
            <PostEditor
              communityPubkey={communityPubkey}
              communityId={communityId}
              parentPostId={replyingTo?.id || post.id}
              parentAuthorPubkey={replyingTo?.author || post.pubkey}
              mode="reply"
              onSuccess={() => {
                setShowReplyEditor(false);
                setReplyingTo(null);
              }}
              onCancel={() => {
                setShowReplyEditor(false);
                setReplyingTo(null);
              }}
            />
          )}

          {/* Comments Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">
              {replies?.length || 0} {replies?.length === 1 ? 'Comment' : 'Comments'}
            </h2>

            {isLoadingReplies ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i}>
                    <CardContent className="p-4 space-y-3">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-16 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : replies && replies.length > 0 ? (
              <div className="space-y-2">
                {replies.map((reply) => (
                  <ReplyItem
                    key={reply.event.id}
                    reply={reply}
                    onReply={handleReply}
                  />
                ))}
              </div>
            ) : (
              <Card className="border-dashed">
                <CardContent className="py-8 text-center">
                  <p className="text-muted-foreground">
                    No comments yet. Be the first to reply!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
