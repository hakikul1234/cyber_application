'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Car, Truck, Bike, Gauge, Bus } from 'lucide-react';

interface SpeedLimitsProps {
  speedLimits: Record<string, number>;
  setSpeedLimits: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  isDisabled: boolean;
}

const vehicleIcons: Record<string, React.ReactNode> = {
  Car: <Car className="h-5 w-5 text-muted-foreground" />,
  Truck: <Truck className="h-5 w-5 text-muted-foreground" />,
  Motorcycle: <Bike className="h-5 w-5 text-muted-foreground" />,
  Bus: <Bus className="h-5 w-5 text-muted-foreground" />,
};

export function SpeedLimits({ speedLimits, setSpeedLimits, isDisabled }: SpeedLimitsProps) {
  const handleLimitChange = (vehicle: string, value: string) => {
    const newLimit = Number(value);
    if (!isNaN(newLimit)) {
      setSpeedLimits(prev => ({
        ...prev,
        [vehicle]: newLimit,
      }));
    }
  };

  return (
    <Card className="glass-pane rounded-xl">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Gauge className="text-primary" />
          Speed Limit Configuration
        </CardTitle>
        <CardDescription>
          Set individual speed limits for different vehicle types.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(speedLimits).map(([vehicle, limit]) => (
          <div key={vehicle} className="space-y-2">
            <Label htmlFor={`speed-limit-${vehicle}`} className="flex items-center gap-2 font-medium">
              {vehicleIcons[vehicle] || <Car className="h-5 w-5 text-muted-foreground" />}
              {vehicle} Speed Limit (km/h)
            </Label>
            <Input
              type="number"
              id={`speed-limit-${vehicle}`}
              value={limit}
              onChange={(e) => handleLimitChange(vehicle, e.target.value)}
              disabled={isDisabled}
              className="font-mono text-lg"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
