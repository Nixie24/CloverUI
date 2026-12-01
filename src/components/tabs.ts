import type { InjectionKey } from "vue";

export interface TabsContext {
    readonly current: string;
    readonly theme: string;
    done: (name: string) => boolean | Promise<boolean>;
    onItemSwitchedLock: (name: string) => boolean | Promise<boolean>;
    updateCurrent: (name: string) => void;
    initBar: () => Promise<void>;
    handleBar: (width: number, left: number) => void;
    handleClick: (name: string) => void;
}

export const TABS_KEY: InjectionKey<TabsContext> = Symbol("clovernt-tabs");
