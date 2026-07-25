/*!
 * @license
 * Derived from class-variance-authority.
 *
 * Copyright 2022 Joe Bell. All rights reserved.
 * SPDX-License-Identifier: Apache-2.0
 *
 * Modified for TeaCSS in 2026 to reuse the merge package's class-value
 * normalization and public ClassValue type. See ../LICENSE-APACHE and
 * ../THIRD_PARTY_NOTICES.md.
 */
import { type ClassValue, toClassString } from "./merge";

export type ClassProp =
  | {
      class: ClassValue;
      className?: never;
    }
  | {
      class?: never;
      className: ClassValue;
    }
  | {
      class?: never;
      className?: never;
    };

type OmitUndefined<T> = T extends undefined ? never : T;
type StringToBoolean<T> = T extends "true" | "false" ? boolean : T;

export type VariantProps<Component extends (...args: never[]) => unknown> = Omit<OmitUndefined<Parameters<Component>[0]>, "class" | "className">;

type ConfigSchema = Record<string, Record<string, ClassValue>>;

type ConfigVariants<T extends ConfigSchema> = {
  [Variant in keyof T]?: StringToBoolean<keyof T[Variant]> | null | undefined;
};

type ConfigVariantsMulti<T extends ConfigSchema> = {
  [Variant in keyof T]?: StringToBoolean<keyof T[Variant]> | StringToBoolean<keyof T[Variant]>[] | undefined;
};

type Config<T> = {
  defaults?: ClassValue;
  variants?: T;
  defaultVariants?: T extends ConfigSchema ? ConfigVariants<T> : never;
  compoundVariants?: T extends ConfigSchema ? ((ConfigVariants<T> | ConfigVariantsMulti<T>) & ClassProp)[] : never;
};

type Props<T> = T extends ConfigSchema ? ConfigVariants<T> & ClassProp : ClassProp;

function falsyToString<T>(value: T): T | string {
  if (typeof value === "boolean") return `${value}`;
  return value === 0 ? "0" : value;
}

/**
 * Build a typed class composer from base classes, variants, defaults, and
 * compound variants. This function only joins classes; it does not resolve
 * TeaCSS conflicts.
 */
export function defineVariants<T>(config?: Config<T>): (props?: Props<T>) => string {
  return (props) => {
    const defaults = config?.defaults;
    const variants = config?.variants;
    const classProps = props as ClassProp | undefined;

    if (variants === undefined || variants === null) {
      return toClassString([defaults, classProps?.class, classProps?.className]);
    }

    const variantSchema = variants as ConfigSchema;
    const defaultVariants = config?.defaultVariants as Record<string, unknown> | undefined;
    const variantProps = props as (ClassProp & Record<string, unknown>) | undefined;
    const variantClasses = Object.keys(variantSchema).map((variantName) => {
      const variantProp = variantProps?.[variantName];

      if (variantProp === null) return null;

      const variantKey = falsyToString(variantProp) || falsyToString(defaultVariants?.[variantName]);
      return variantSchema[variantName][String(variantKey)];
    });

    const compoundVariants = config?.compoundVariants as (ClassProp & Record<string, unknown>)[] | undefined;
    let compoundClasses: ClassValue[] | undefined;

    if (compoundVariants !== undefined && compoundVariants.length !== 0) {
      const definedProps: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(variantProps ?? {})) {
        if (value !== undefined) definedProps[key] = value;
      }

      const resolvedProps: Record<string, unknown> = {
        ...defaultVariants,
        ...definedProps,
      };
      compoundClasses = [];

      for (const compoundVariant of compoundVariants) {
        const { class: variantClass, className: variantClassName, ...conditions } = compoundVariant;
        const matches = Object.entries(conditions).every(([key, value]) => (Array.isArray(value) ? (value as readonly unknown[]).includes(resolvedProps[key]) : resolvedProps[key] === value));

        if (matches) compoundClasses.push(variantClass, variantClassName);
      }
    }

    return toClassString([defaults, variantClasses, compoundClasses, classProps?.class, classProps?.className]);
  };
}
