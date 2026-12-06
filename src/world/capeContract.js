/**
 * Shared cape descriptor reference.
 *
 * Every runtime consumer imports its path object from here. Because the three
 * exports are the same object reference as `CAPE_ROAD.paths`, the release check
 * can compare identity without booting Three or the DOM.
 */
import { CAPE_ROAD } from './capeRoad.js';

export { CAPE_ROAD };
export const CAPE_RENDER_PATHS = CAPE_ROAD.paths;
export const CAPE_RADAR_PATHS = CAPE_ROAD.paths;
export const CAPE_LANE_PATHS = CAPE_ROAD.paths;
