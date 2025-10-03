import { Flame, TrendingUp, Clock, Trophy } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type SortOption = 'hot' | 'new' | 'top';

interface SortControlsProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export function SortControls({ value, onChange }: SortControlsProps) {
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as SortOption)}>
      <TabsList>
        <TabsTrigger value="hot" className="gap-2">
          <Flame className="h-4 w-4" />
          Hot
        </TabsTrigger>
        <TabsTrigger value="new" className="gap-2">
          <Clock className="h-4 w-4" />
          New
        </TabsTrigger>
        <TabsTrigger value="top" className="gap-2">
          <Trophy className="h-4 w-4" />
          Top
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
