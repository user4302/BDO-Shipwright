/**
 * Type definitions for leader-line
 * A JavaScript library for creating SVG-based leader lines between HTML/SVG elements
 * @see https://github.com/anseki/leader-line
 */
declare module 'leader-line' {
    /**
     * Configuration options for creating a leader line
     */
    interface LeaderLineOptions {
        color?: string;
        size?: number;
        path?: 'straight' | 'arc' | 'fluid' | 'magnet';
        startSocket?: 'top' | 'right' | 'bottom' | 'left';
        endSocket?: 'top' | 'right' | 'bottom' | 'left';
        startSocketGravity?: [number, number];
        endSocketGravity?: [number, number];
        startPlug?: 'behind' | 'arrow1' | 'arrow2' | 'arrow3' | 'square' | 'cross';
        endPlug?: 'behind' | 'arrow1' | 'arrow2' | 'arrow3' | 'square' | 'cross';
        startPlugSize?: number;
        endPlugSize?: number;
        startPlugColor?: string;
        endPlugColor?: string;
        dash?: boolean | { len: number; gap: number };
        gradient?: boolean | { startColor: string; endColor: string };
        hide?: boolean;
    }

    /**
     * Creates a leader line between two elements
     * @class LeaderLine
     * @param {HTMLElement | SVGElement | string} startElement - Starting element or its selector
     * @param {HTMLElement | SVGElement | string} endElement - Ending element or its selector
     * @param {LeaderLineOptions} [options] - Configuration options for the leader line
     */
    export default class LeaderLine {
        constructor(startElement: HTMLElement | SVGElement | string, endElement: HTMLElement | SVGElement | string, options?: LeaderLineOptions);
        /**
         * Updates the positions of all leader lines
         * @static
         * @overload
         */
        static position(): void;
        /**
         * Updates positions after executing the provided function
         * @static
         * @overload
         * @param {Function} updateFunction - Function to execute before updating positions
         */
        static position(updateFunction: () => void): void;
        /**
         * Updates positions with specific context
         * @static
         * @overload
         * @param {undefined} updateFunction - Must be undefined when using options
         * @param {Object} options - Position update options
         * @param {Window|Document|HTMLElement|SVGElement} options.context - Context element for position calculation
         */
        static position(updateFunction: undefined, options: { context: Window | Document | HTMLElement | SVGElement }): void;
        static position(updateFunction?: () => void, options?: { context: Window | Document | HTMLElement | SVGElement }): void;
        /**
         * Sets default options for all new leader lines
         * @static
         * @param {LeaderLineOptions} options - Default options to apply
         */
        static setOptions(options: LeaderLineOptions): void;
        /**
         * Updates options for this leader line
         * @param {LeaderLineOptions} options - New options to apply
         */
        setOptions(options: LeaderLineOptions): void;
        /**
         * Updates the position of this leader line
         */
        position(): void;
        /**
         * Shows the leader line with optional animation
         * @param {Object} [animationOptions] - Animation configuration
         * @param {number} [animationOptions.duration] - Animation duration in milliseconds
         * @param {string} [animationOptions.timing] - CSS timing function for animation
         * @param {Function} [animationOptions.done] - Callback when animation completes
         * @returns {LeaderLine} This instance for chaining
         */
        show(animationOptions?: { duration?: number, timing?: string, done?: () => void }): this;
        /**
         * Hides the leader line with optional animation
         * @param {Object} [animationOptions] - Animation configuration
         * @param {number} [animationOptions.duration] - Animation duration in milliseconds
         * @param {string} [animationOptions.timing] - CSS timing function for animation
         * @param {Function} [animationOptions.done] - Callback when animation completes
         * @returns {LeaderLine} This instance for chaining
         */
        hide(animationOptions?: { duration?: number, timing?: string, done?: () => void }): this;
        /**
         * Removes the leader line and its resources
         */
        remove(): void;
        /**
         * Gets a leader line by its ID
         * @static
         * @param {string} id - The ID of the leader line to find
         * @returns {LeaderLine | null} The found leader line or null if not found
         */
        static getById(id: string): LeaderLine | null;
        /**
         * Gets a leader line by its start and end elements
         * @static
         * @param {HTMLElement | SVGElement | string} startElement - Starting element or its selector
         * @param {HTMLElement | SVGElement | string} endElement - Ending element or its selector
         * @returns {LeaderLine | null} The found leader line or null if not found
         */
        static getByRoots(startElement: HTMLElement | SVGElement | string, endElement: HTMLElement | SVGElement | string): LeaderLine | null;
        /**
         * Gets all leader lines starting from the specified element
         * @static
         * @param {HTMLElement | SVGElement | string} startElement - Starting element or its selector
         * @returns {LeaderLine[]} Array of leader lines starting from the element
         */
        static getByStart(startElement: HTMLElement | SVGElement | string): LeaderLine[];
        /**
         * Gets all leader lines ending at the specified element
         * @static
         * @param {HTMLElement | SVGElement | string} endElement - Ending element or its selector
         * @returns {LeaderLine[]} Array of leader lines ending at the element
         */
        static getByEnd(endElement: HTMLElement | SVGElement | string): LeaderLine[];
        /**
         * Map of all leader lines by their IDs
         * @static
         * @type {Object.<string, LeaderLine>}
         */
        static mapById: { [id: string]: LeaderLine };
        /**
         * Map of leader lines by their starting elements
         * @static
         * @type {Map<HTMLElement | SVGElement, Set<LeaderLine>>}
         */
        static mapByStart: Map<HTMLElement | SVGElement, Set<LeaderLine>>;
        /**
         * Map of leader lines by their ending elements
         * @static
         * @type {Map<HTMLElement | SVGElement, Set<LeaderLine>>}
         */
        static mapByEnd: Map<HTMLElement | SVGElement, Set<LeaderLine>>;
        /**
         * Unique identifier for this leader line
         * @type {string}
         */
        id: string;
        /**
         * Starting element of the leader line
         * @type {HTMLElement | SVGElement}
         */
        start: HTMLElement | SVGElement;
        /**
         * Ending element of the leader line
         * @type {HTMLElement | SVGElement}
         */
        end: HTMLElement | SVGElement;
        /**
         * Current options of the leader line
         * @type {LeaderLineOptions}
         */
        options: LeaderLineOptions;
    }
}
