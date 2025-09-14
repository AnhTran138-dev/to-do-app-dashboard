export const LocalStorage = {
  get: <T>(key: string): Promise<T | null> => {
    return new Promise((resolve) => {
      try {
        const raw = window.localStorage.getItem(key);
        if (!raw) {
          resolve(null);
          return;
        }
        const parsed: T = JSON.parse(raw) as T;
        resolve(parsed);
      } catch (error) {
        console.error("LocalStorage.get error:", error);
        resolve(null);
      }
    });
  },

  set: <T>(key: string, value: T): Promise<void> => {
    return new Promise((resolve) => {
      try {
        const raw = JSON.stringify(value);
        window.localStorage.setItem(key, raw);
      } catch (error) {
        console.error("LocalStorage.set error:", error);
      } finally {
        resolve();
      }
    });
  },

  remove: (key: string): Promise<void> => {
    return new Promise((resolve) => {
      try {
        window.localStorage.removeItem(key);
      } catch (error) {
        console.error("LocalStorage.remove error:", error);
      } finally {
        resolve();
      }
    });
  },
};
