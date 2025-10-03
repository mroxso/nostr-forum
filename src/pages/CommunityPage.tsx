import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { nip19 as nip19Tools } from 'nostr-tools';
import { ArrowLeft, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PostCard, PostCardSkeleton } from '@/components/forum/PostCard';
import { PostEditor } from '@/components/forum/PostEditor';
import { SortControls, type SortOption } from '@/components/forum/SortControls';
import { useCommunityPosts } from '@/hooks/useCommunityPosts';
import { usePostVotes } from '@/hooks/usePostVotes';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { RelaySelector } from '@/components/RelaySelector';
import { sortPosts } from '@/lib/sortPosts';

export function CommunityPage() {
  const { naddr, nip19 } = useParams<{ naddr?: string; nip19?: string }>();
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [sortOption, setSortOption] = useState<SortOption>('hot');

  const identifier = naddr || nip19;
  let communityPubkey = '';
  let communityId = '';
  let communityName = '';

  try {
    if (identifier) {
      const decoded = nip19Tools.decode(identifier);
      if (decoded.type === 'naddr' && decoded.data.kind === 34550) {
        communityPubkey = decoded.data.pubkey;
        communityId = decoded.data.identifier;
      }
    }
  } catch (error) {
    console.error('Failed to decode naddr:', error);
  }

  const { data: posts, isLoading } = useCommunityPosts(communityPubkey, communityId);

  // Get votes for all posts and create posts with scores
  const postsWithScores = useMemo(() => {
    if (!posts) return [];
    return posts.map((post) => ({
      ...post,
      score: 0, // Will be updated by individual queries
    }));
  }, [posts]);

  const sortedPosts = useMemo(() => {
    return sortPosts(postsWithScores, sortOption);
  }, [postsWithScores, sortOption]);

  if (!communityPubkey || !communityId) {
    return (
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Invalid community address</p>
            <Button onClick={() => navigate('/')} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Communities
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </div>

          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src="" alt={communityId} />
              <AvatarFallback>{communityId.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                {communityName || communityId}
              </h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>Community</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <div className="space-y-4">
          {/* Controls */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <SortControls value={sortOption} onChange={setSortOption} />
            <div className="flex gap-2 w-full sm:w-auto">
              <RelaySelector />
              <Button
                onClick={() => setShowCreatePost(!showCreatePost)}
                className="flex-1 sm:flex-none"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Post
              </Button>
            </div>
          </div>

          {/* Create Post Editor */}
          {showCreatePost && (
            <PostEditor
              communityPubkey={communityPubkey}
              communityId={communityId}
              mode="post"
              onSuccess={() => setShowCreatePost(false)}
              onCancel={() => setShowCreatePost(false)}
            />
          )}

          {/* Posts List */}
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <PostCardSkeleton key={i} />
              ))}
            </div>
          ) : sortedPosts && sortedPosts.length > 0 ? (
            <div className="space-y-4">
              {sortedPosts.map((post) => (
                <PostCard key={post.event.id} post={post} />
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-12 px-8 text-center">
                <div className="max-w-sm mx-auto space-y-6">
                  <p className="text-muted-foreground">
                    No posts yet. Be the first to post!
                  </p>
                  {user && (
                    <Button onClick={() => setShowCreatePost(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Post
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
