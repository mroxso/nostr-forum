import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CommunityCard } from '@/components/forum/CommunityCard';
import { SearchBar } from '@/components/forum/SearchBar';
import { useCommunities } from '@/hooks/useCommunities';
import { RelaySelector } from '@/components/RelaySelector';
import { Card, CardContent } from '@/components/ui/card';

export function ForumHomePage() {
  const { data: communities, isLoading } = useCommunities();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCommunities = communities?.filter((community) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      community.name?.toLowerCase().includes(query) ||
      community.description?.toLowerCase().includes(query) ||
      community.d.toLowerCase().includes(query)
    );
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Communities</h1>
            <p className="text-muted-foreground">
              Discover and join communities on Nostr
            </p>
          </div>
          <Button size="lg" className="w-full md:w-auto">
            <Plus className="h-5 w-5 mr-2" />
            Create Community
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <SearchBar
            onSearch={setSearchQuery}
            placeholder="Search communities..."
            className="flex-1"
          />
          <RelaySelector />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <div className="flex gap-3">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCommunities && filteredCommunities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCommunities.map((community) => (
            <CommunityCard key={community.event.id} community={community} />
          ))}
        </div>
      ) : (
        <div className="col-span-full">
          <Card className="border-dashed">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-6">
                <p className="text-muted-foreground">
                  {searchQuery
                    ? 'No communities found matching your search.'
                    : 'No communities found. Try another relay?'}
                </p>
                <RelaySelector className="w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
