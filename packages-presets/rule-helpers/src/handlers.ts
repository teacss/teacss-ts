export type ValueHandlerCallback<T extends object> = (str: string, theme?: T) => string | number | undefined;

export type ValueHandler<K extends string, T extends object> = { [S in K]: ValueHandler<K, T> } & {
  (str: string, theme?: T): string | undefined;
  __options: {
    sequence: K[];
  };
};

export function createValueHandler<K extends string, T extends object>(handlers: Record<K, ValueHandlerCallback<T>>): ValueHandler<K, T> {
  const names = Object.keys(handlers) as K[];
  const accessorPrototype = Object.create(Function.prototype);
  const sequences = new WeakMap<ValueHandler<K, T>, K[]>();

  function createChain(sequence: K[]): ValueHandler<K, T> {
    const processors = [...sequence];
    const chain = ((str: string, theme?: T) => {
      for (const name of processors) {
        const result = handlers[name](str, theme);
        if (result != null) return result;
      }
    }) as ValueHandler<K, T>;
    chain.__options = { sequence: [...processors] };
    sequences.set(chain, processors);
    Object.setPrototypeOf(chain, accessorPrototype);
    return chain;
  }

  function defineAccessors(target: object) {
    for (const name of names) {
      Object.defineProperty(target, name, {
        enumerable: true,
        configurable: true,
        get(this: ValueHandler<K, T>) {
          const chain = createChain([...(sequences.get(this) ?? []), name]);
          Object.defineProperty(this, name, { enumerable: true, configurable: true, value: chain });
          return chain;
        },
      });
    }
  }

  defineAccessors(accessorPrototype);
  const handler = createChain([]);
  defineAccessors(handler);
  return handler;
}
