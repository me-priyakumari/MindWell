import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface Mood {
  id: string;
  moodRating: number;
  moodType: string;
  createdAt: string;
}

interface MoodChartProps {
  moods: Mood[];
}

export function MoodChart({ moods }: MoodChartProps) {
  const chartData = useMemo(() => {
    // Get last 7 days of moods, with today being the rightmost
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      return date;
    });

    return last7Days.map(date => {
      const dayMoods = moods.filter(mood => {
        const moodDate = new Date(mood.createdAt);
        return moodDate.toDateString() === date.toDateString();
      });

      // Get average mood for the day
      const averageMood = dayMoods.length > 0
        ? dayMoods.reduce((sum, mood) => sum + mood.moodRating, 0) / dayMoods.length
        : null;

      return {
        date,
        averageMood,
        dayLabel: date.toLocaleDateString('en-US', { weekday: 'short' }),
        fullDate: date.toLocaleDateString(),
        moodCount: dayMoods.length
      };
    });
  }, [moods]);

  const moodTrend = useMemo(() => {
    const validMoods = chartData.filter(day => day.averageMood !== null);
    if (validMoods.length < 2) return 'stable';

    const firstHalf = validMoods.slice(0, Math.ceil(validMoods.length / 2));
    const secondHalf = validMoods.slice(Math.floor(validMoods.length / 2));

    const firstAvg = firstHalf.reduce((sum, day) => sum + (day.averageMood || 0), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, day) => sum + (day.averageMood || 0), 0) / secondHalf.length;

    const difference = secondAvg - firstAvg;
    if (difference > 0.3) return 'improving';
    if (difference < -0.3) return 'declining';
    return 'stable';
  }, [chartData]);

  const getTrendIcon = () => {
    switch (moodTrend) {
      case 'improving':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getTrendColor = () => {
    switch (moodTrend) {
      case 'improving':
        return 'text-green-600 bg-green-100';
      case 'declining':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getMoodColor = (rating: number) => {
    if (rating >= 4.5) return 'bg-green-500';
    if (rating >= 3.5) return 'bg-lime-500';
    if (rating >= 2.5) return 'bg-yellow-500';
    if (rating >= 1.5) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const maxHeight = 80; // Maximum height in pixels

  return (
    <div className="space-y-4">
      {/* Trend Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium">7-Day Trend:</span>
          <Badge className={getTrendColor()}>
            {getTrendIcon()}
            <span className="ml-1 capitalize">{moodTrend}</span>
          </Badge>
        </div>
        {moods.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {moods.length} total entries
          </span>
        )}
      </div>

      {/* Chart */}
      <div className="bg-muted rounded-lg p-4">
        {/* Day Labels */}
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          {chartData.map((day, index) => (
            <span key={index} className="text-center flex-1">
              {day.dayLabel}
            </span>
          ))}
        </div>

        {/* Chart Bars */}
        <div className="flex justify-between items-end h-24 mb-2">
          {chartData.map((day, index) => (
            <div key={index} className="flex-1 flex justify-center">
              {day.averageMood !== null ? (
                <div
                  className={`w-8 rounded-t transition-all duration-300 hover:opacity-80 ${getMoodColor(day.averageMood)}`}
                  style={{ 
                    height: `${(day.averageMood / 5) * maxHeight}px`,
                    minHeight: '4px'
                  }}
                  title={`${day.fullDate}: ${day.averageMood.toFixed(1)}/5 (${day.moodCount} ${day.moodCount === 1 ? 'entry' : 'entries'})`}
                  data-testid={`mood-bar-${index}`}
                />
              ) : (
                <div
                  className="w-8 rounded bg-gray-200"
                  style={{ height: '4px' }}
                  title={`${day.fullDate}: No mood data`}
                  data-testid={`mood-bar-empty-${index}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Scale Indicators */}
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Poor (1)</span>
          <span className="text-center">Neutral (3)</span>
          <span>Great (5)</span>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-5 gap-2 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 rounded bg-red-500"></div>
          <span className="text-muted-foreground">Very Sad</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 rounded bg-orange-500"></div>
          <span className="text-muted-foreground">Sad</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 rounded bg-yellow-500"></div>
          <span className="text-muted-foreground">Neutral</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 rounded bg-lime-500"></div>
          <span className="text-muted-foreground">Happy</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span className="text-muted-foreground">Very Happy</span>
        </div>
      </div>

      {/* Summary Stats */}
      {moods.length > 0 && (
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-lg font-semibold text-foreground">
              {(moods.slice(0, 7).reduce((sum, mood) => sum + mood.moodRating, 0) / Math.min(moods.length, 7)).toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground">7-day average</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-foreground">
              {Math.max(...moods.slice(0, 30).map(m => m.moodRating))}
            </div>
            <div className="text-xs text-muted-foreground">Highest (30d)</div>
          </div>
          <div>
            <div className="text-lg font-semibold text-foreground">
              {Math.min(...moods.slice(0, 30).map(m => m.moodRating))}
            </div>
            <div className="text-xs text-muted-foreground">Lowest (30d)</div>
          </div>
        </div>
      )}
    </div>
  );
}
