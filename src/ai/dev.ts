import { config } from 'dotenv';
config();

import '@/ai/flows/classify-vehicle-type.ts';
import '@/ai/flows/detect-vehicles-and-estimate-speed.ts';
import '@/ai/flows/check-speed-limit.ts';