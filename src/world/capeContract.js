/**
 * Shared cape descriptor reference.
 *
 * Every runtime consumer imports the one canonical `CAPE_ROAD` object and reads
 * its finalized `paths` property directly. There is deliberately no second
 * descriptor or per-consumer path alias here: identity is the contract, and a
 * duplicated export would make ownership ambiguous again.
 */
import { CAPE_ROAD } from './capeRoad.js';

export { CAPE_ROAD };
