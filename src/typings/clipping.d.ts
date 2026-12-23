import { NICHES, PLATFORMS } from '../constants/clipping';

export namespace Clipping {
  export type Platform = typeof PLATFORMS[keyof typeof PLATFORMS];
  export type Niche = typeof NICHES[keyof typeof NICHES];
}
