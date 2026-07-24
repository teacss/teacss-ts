export function observePrepareStackTraceWrites() {
  const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
  let current = Error.prepareStackTrace;
  let writes = 0;
  Object.defineProperty(Error, "prepareStackTrace", {
    configurable: true,
    get: () => current,
    set(value) {
      writes++;
      current = value;
    },
  });

  return {
    restore() {
      if (descriptor) Object.defineProperty(Error, "prepareStackTrace", descriptor);
      else Reflect.deleteProperty(Error, "prepareStackTrace");
    },
    writeCount() {
      return writes;
    },
  };
}
