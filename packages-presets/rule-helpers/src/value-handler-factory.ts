export type ValueHandlerResult = string | number | undefined;

export type ValueHandlerCallback<T extends object> = (str: string, theme?: T) => ValueHandlerResult;

type SelectedValueHandlerResult<K extends string, T extends object, Handlers extends Record<K, ValueHandlerCallback<T>>, Selected extends K> = [Selected] extends [never] ? ValueHandlerResult : ReturnType<Handlers[Selected]>;

export type ValueHandler<K extends string, T extends object, Handlers extends Record<K, ValueHandlerCallback<T>> = Record<K, ValueHandlerCallback<T>>, Selected extends K = never> = { [Name in K]: ValueHandler<K, T, Handlers, Selected | Name> } & {
  (str: string, theme?: T): SelectedValueHandlerResult<K, T, Handlers, Selected>;
  readonly __options: {
    readonly sequence: readonly K[];
  };
};

export function createValueHandler<K extends string, T extends object, const Handlers extends Record<K, ValueHandlerCallback<T>> = Record<K, ValueHandlerCallback<T>>>(handlers: Handlers): ValueHandler<K, T, Handlers> {
  type RuntimeValueHandler = ValueHandler<K, T>;

  if (Object.hasOwn(handlers, "__options")) throw new Error('"__options" is a reserved createValueHandler name');

  const names = Object.keys(handlers) as K[];
  const accessorPrototype = Object.create(Function.prototype);
  const sequences = new WeakMap<RuntimeValueHandler, readonly K[]>();

  function createChain(sequence: readonly K[]): RuntimeValueHandler {
    const processors = Object.freeze([...sequence]);
    const chain = ((str: string, theme?: T) => {
      for (const name of processors) {
        const result = handlers[name](str, theme);
        if (result != null) return result;
      }
    }) as RuntimeValueHandler;
    Object.defineProperty(chain, "__options", {
      enumerable: true,
      value: Object.freeze({ sequence: Object.freeze([...processors]) }),
    });
    sequences.set(chain, processors);
    Object.setPrototypeOf(chain, accessorPrototype);
    return chain;
  }

  function defineAccessors(target: object) {
    for (const name of names) {
      Object.defineProperty(target, name, {
        enumerable: true,
        configurable: true,
        get(this: RuntimeValueHandler) {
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
  return handler as ValueHandler<K, T, Handlers>;
}
