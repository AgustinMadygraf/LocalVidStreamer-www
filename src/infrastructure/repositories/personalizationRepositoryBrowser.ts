import type { PersonalizationRepository } from "@/application/ports/personalizationRepository";
import type {
  ContinueWatchingItem,
  MyListItem,
  PersonalizationSnapshot
} from "@/domain/personalization";

const MY_LIST_KEY = "localvidstreamer.my_list.v1";
const CONTINUE_WATCHING_KEY = "localvidstreamer.continue_watching.v1";

export const personalizationRepositoryBrowser: PersonalizationRepository = {
  readSnapshot() {
    return {
      myList: readList<MyListItem>(MY_LIST_KEY),
      continueWatching: readList<ContinueWatchingItem>(CONTINUE_WATCHING_KEY)
    };
  },
  writeSnapshot(snapshot) {
    writeList(MY_LIST_KEY, snapshot.myList);
    writeList(CONTINUE_WATCHING_KEY, snapshot.continueWatching);
  }
};

function readList<T>(key: string): T[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(key);

    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (error) {
    console.warn("[personalization] Failed to read storage key.", {
      key,
      error
    });
    return [];
  }
}

function writeList<T>(key: string, value: T[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("[personalization] Failed to write storage key.", {
      key,
      error
    });
  }
}

export function createEmptyPersonalizationSnapshot(): PersonalizationSnapshot {
  return {
    myList: [],
    continueWatching: []
  };
}
