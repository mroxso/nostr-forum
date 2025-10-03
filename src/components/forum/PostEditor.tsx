import { useState } from 'react';
import { Send } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreatePost, useCreateReply } from '@/hooks/useCreatePost';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { useToast } from '@/hooks/useToast';

interface PostEditorProps {
  communityPubkey: string;
  communityId: string;
  parentPostId?: string;
  parentAuthorPubkey?: string;
  mode: 'post' | 'reply';
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function PostEditor({
  communityPubkey,
  communityId,
  parentPostId,
  parentAuthorPubkey,
  mode,
  onSuccess,
  onCancel,
}: PostEditorProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { user } = useCurrentUser();
  const { toast } = useToast();

  const { mutate: createPost, isPending: isPostPending } = useCreatePost();
  const { mutate: createReply, isPending: isReplyPending } = useCreateReply();

  const isPending = isPostPending || isReplyPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to post',
        variant: 'destructive',
      });
      return;
    }

    if (!content.trim()) {
      toast({
        title: 'Error',
        description: 'Content cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    if (mode === 'post') {
      createPost(
        {
          content: content.trim(),
          title: title.trim() || undefined,
          communityPubkey,
          communityId,
        },
        {
          onSuccess: () => {
            setTitle('');
            setContent('');
            toast({
              title: 'Success',
              description: 'Post created successfully',
            });
            onSuccess?.();
          },
          onError: (error) => {
            toast({
              title: 'Error',
              description: error instanceof Error ? error.message : 'Failed to create post',
              variant: 'destructive',
            });
          },
        }
      );
    } else if (mode === 'reply' && parentPostId && parentAuthorPubkey) {
      createReply(
        {
          content: content.trim(),
          parentPostId,
          parentAuthorPubkey,
          communityPubkey,
          communityId,
        },
        {
          onSuccess: () => {
            setContent('');
            toast({
              title: 'Success',
              description: 'Reply posted successfully',
            });
            onSuccess?.();
          },
          onError: (error) => {
            toast({
              title: 'Error',
              description: error instanceof Error ? error.message : 'Failed to post reply',
              variant: 'destructive',
            });
          },
        }
      );
    }
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="pt-6 text-center text-muted-foreground">
          <p>You must be logged in to {mode === 'post' ? 'create a post' : 'reply'}.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === 'post' ? 'Create Post' : 'Add Reply'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'post' && (
            <div className="space-y-2">
              <Label htmlFor="title">Title (optional)</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a title for your post"
                disabled={isPending}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={mode === 'post' ? 'What would you like to discuss?' : 'Write your reply...'}
              rows={mode === 'post' ? 8 : 4}
              disabled={isPending}
              className="resize-none"
            />
          </div>

          <div className="flex gap-2 justify-end">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={isPending || !content.trim()}>
              <Send className="h-4 w-4 mr-2" />
              {isPending ? 'Posting...' : mode === 'post' ? 'Create Post' : 'Reply'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
