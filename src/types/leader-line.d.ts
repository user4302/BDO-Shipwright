declare module 'leader-line' {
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

    export default class LeaderLine {
        constructor(startElement: HTMLElement | SVGElement | string, endElement: HTMLElement | SVGElement | string, options?: LeaderLineOptions);
        static position(): void;
        static position(updateFunction: () => void): void;
        static position(updateFunction: undefined, options: { context: Window | Document | HTMLElement | SVGElement }): void;
        static position(updateFunction?: () => void, options?: { context: Window | Document | HTMLElement | SVGElement }): void;
        static setOptions(options: LeaderLineOptions): void;
        setOptions(options: LeaderLineOptions): void;
        position(): void;
        show(animationOptions?: { duration?: number, timing?: string, done?: () => void }): this;
        hide(animationOptions?: { duration?: number, timing?: string, done?: () => void }): this;
        remove(): void;
        static getById(id: string): LeaderLine | null;
        static getByRoots(startElement: HTMLElement | SVGElement | string, endElement: HTMLElement | SVGElement | string): LeaderLine | null;
        static getByStart(startElement: HTMLElement | SVGElement | string): LeaderLine[];
        static getByEnd(endElement: HTMLElement | SVGElement | string): LeaderLine[];
        static mapById: { [id: string]: LeaderLine };
        static mapByStart: Map<HTMLElement | SVGElement, Set<LeaderLine>>;
        static mapByEnd: Map<HTMLElement | SVGElement, Set<LeaderLine>>;
        id: string;
        start: HTMLElement | SVGElement;
        end: HTMLElement | SVGElement;
        options: LeaderLineOptions;
    }
}
