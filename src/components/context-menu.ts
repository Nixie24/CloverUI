import type { InjectionKey } from "vue";

export type MenuListener = (...args: unknown[]) => void;

export interface MenuEmitter {
    on: (name: string, listener: MenuListener) => void;
    off: (name: string, listener: MenuListener) => void;
    emit: (name: string, ...args: unknown[]) => void;
}

export interface ContextMenuInstance {
    readonly minMargin: number;
    close: (param?: unknown) => void;
    declareNonNormalItemType: () => void;
    handleItemsNumberChange: () => void;
    readonly emitter: MenuEmitter;
}

export const ROOT_MENU_INSTANCE: InjectionKey<() => ContextMenuInstance> =
    Symbol("clovernt-root-menu");
export const MENU_INSTANCE: InjectionKey<() => ContextMenuInstance> =
    Symbol("clovernt-menu");

let idSeed = 0;

export function createMenuId(): string {
    idSeed += 1;
    return `--q-pulldown-menu-${idSeed}`;
}

export function createEmitter(): MenuEmitter {
    const listeners = new Map<string, Set<MenuListener>>();

    return {
        on(name, listener) {
            let set = listeners.get(name);
            if (!set) {
                set = new Set();
                listeners.set(name, set);
            }
            set.add(listener);
        },
        off(name, listener) {
            listeners.get(name)?.delete(listener);
        },
        emit(name, ...args) {
            listeners.get(name)?.forEach(listener => listener(...args));
        },
    };
}
