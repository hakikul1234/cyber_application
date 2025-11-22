import type { DetectVehiclesAndEstimateSpeedOutput } from '@/ai/flows/detect-vehicles-and-estimate-speed';

export type Violation =
  DetectVehiclesAndEstimateSpeedOutput['violations'][number] & { id: string };
