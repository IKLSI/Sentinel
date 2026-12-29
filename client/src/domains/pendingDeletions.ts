import { useSyncExternalStore } from "react";

let hiddenIds: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const publish = (next: ReadonlySet<string>) => {
  hiddenIds = next;
  for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const currentHiddenIds = () => hiddenIds;

export const hideDeleted = (id: string): void =>
  publish(new Set(hiddenIds).add(id));

export const restoreDeleted = (id: string): void =>
  publish(new Set([...hiddenIds].filter((hiddenId) => hiddenId !== id)));

export const useHiddenDeletions = (): ReadonlySet<string> =>
  useSyncExternalStore(subscribe, currentHiddenIds);
