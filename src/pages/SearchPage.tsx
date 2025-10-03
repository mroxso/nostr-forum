import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SearchBar } from '@/components/forum/SearchBar';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForumSearch, type SearchFilters } from '@/hooks/useForumSearch';
import { CommunityCard } from '@/components/forum/CommunityCard';
import { PostCard } from '@/components/forum/PostCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

export function SearchPage() {
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  
  const { data: results, isLoading } = useForumSearch(filters);

  const handleSearch = (query: string) => {
    setFilters((prev) => ({ ...prev, query }));
  };

  const communities = results?.filter((r) => r.type === 'community') || [];
  const posts = results?.filter((r) => r.type === 'post') || [];

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Search</h1>
        
        <div className="flex gap-4">
          <SearchBar
            onSearch={handleSearch}
            placeholder="Search communities, posts, and discussions..."
            className="flex-1"
          />
          
          <Sheet open={showFilters} onOpenChange={setShowFilters}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="flex-shrink-0">
                <Filter className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="type">Content Type</Label>
                  <Select
                    value={filters.kind?.toString() || 'all'}
                    onValueChange={(value) => {
                      setFilters((prev) => ({
                        ...prev,
                        kind: value === 'all' ? undefined : parseInt(value),
                      }));
                    }}
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="All types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All types</SelectItem>
                      <SelectItem value="34550">Communities</SelectItem>
                      <SelectItem value="1111">Posts</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setFilters({ query: filters.query });
                    setShowFilters(false);
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {!filters.query ? (
        <Card className="border-dashed">
          <CardContent className="py-12 px-8 text-center">
            <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              Enter a search query to find communities and posts
            </p>
          </CardContent>
        </Card>
      ) : isLoading ? (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4">Communities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      ) : results && results.length > 0 ? (
        <div className="space-y-8">
          {communities.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Communities ({communities.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {communities.map((result) => {
                  const d = result.event.tags.find(([name]) => name === 'd')?.[1];
                  const name = result.event.tags.find(([name]) => name === 'name')?.[1];
                  const description = result.event.tags.find(
                    ([name]) => name === 'description'
                  )?.[1];
                  const image = result.event.tags.find(([name]) => name === 'image')?.[1];
                  const isPublic = result.event.tags.some(([name]) => name === 'public');
                  const isOpen = result.event.tags.some(([name]) => name === 'open');
                  const moderators = result.event.tags
                    .filter(([name, , , role]) => name === 'p' && role === 'moderator')
                    .map(([, pubkey]) => pubkey);

                  if (!d) return null;

                  return (
                    <CommunityCard
                      key={result.event.id}
                      community={{
                        d,
                        name,
                        description,
                        image,
                        isPublic,
                        isOpen,
                        moderators,
                        event: result.event,
                        author: result.event.pubkey,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {posts.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Posts ({posts.length})</h2>
              <div className="space-y-4">
                {posts.map((result) => {
                  const title = result.event.tags.find(([name]) => name === 'title')?.[1];
                  const communityAddress = result.event.tags.find(
                    ([name]) => name === 'A'
                  )?.[1];
                  const parentEventId = result.event.tags.find(([name]) => name === 'e')?.[1];

                  return (
                    <PostCard
                      key={result.event.id}
                      post={{
                        event: result.event,
                        title,
                        communityAddress,
                        parentEventId,
                        isTopLevel: true,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="py-12 px-8 text-center">
            <p className="text-muted-foreground">
              No results found for "{filters.query}"
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
