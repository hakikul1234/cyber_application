'use client';

import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { Violation } from '@/lib/types';
import { Badge } from '../ui/badge';
import { VideoOff, CheckCircle } from 'lucide-react';

interface ViolationsTableProps {
  violations: Violation[];
  speedLimits: Record<string, number>;
}

export function ViolationsTable({ violations, speedLimits }: ViolationsTableProps) {
  if (violations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-muted bg-muted/20 py-20 text-center">
        <VideoOff className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-bold font-headline">No Violations Logged</h3>
        <p className="text-muted-foreground">Upload a video to start detecting traffic violations.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[150px]">Preview</TableHead>
            <TableHead>Vehicle Type</TableHead>
            <TableHead>Speed (km/h)</TableHead>
            <TableHead>Speed Limit (km/h)</TableHead>
            <TableHead>Timestamp</TableHead>
            <TableHead className="text-right">Alert Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {violations.map((v) => {
            const speedLimit = speedLimits[v.vehicleType] ?? 60;
            return (
              <TableRow key={v.id}>
                <TableCell>
                  <video
                    src={v.videoClip}
                    className="h-20 w-28 rounded-md object-cover bg-black"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                </TableCell>
                <TableCell className="font-medium">
                  <Badge variant="secondary" className="capitalize">{v.vehicleType}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={v.speed > speedLimit ? "destructive" : "default"} className="font-mono text-base">
                    {v.speed.toFixed(1)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono text-base">
                    {speedLimit}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(v.timestamp).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2 text-green-400">
                    <CheckCircle className="h-4 w-4" />
                    <span className="font-medium">Alert Sent</span>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  );
}
