// Entrance animations wait for the boot sequence to finish or be skipped.
const listeners = new Set<() => void>();
let booted = false;

export const onBooted = (listener: () => void) => {
  if (booted) {
    listener();
    return () => {};
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const markBooted = () => {
  if (booted) return;
  booted = true;
  document.documentElement.dataset.booted = '';
  listeners.forEach((listener) => listener());
  listeners.clear();
};
