import { createDefiner, defineRecipe as defineStandaloneRecipe, type VariantProps } from "@teacss/classes";
import { defineRecipe as defineNormalRecipe, type VariantProps as NormalVariantProps } from "teacss";

type Equal<Left, Right> = (<Value>() => Value extends Left ? 1 : 2) extends <Value>() => Value extends Right ? 1 : 2 ? true : false;
type Assert<Condition extends true> = Condition;

function assertSourceEntryInference() {
  const normal = defineNormalRecipe({
    parts: {
      root: "",
      icon: "",
    },
    variants: {
      tone: {
        neutral: {
          root: "color:gray-700",
        },
      },
    },
  });
  const standalone = defineStandaloneRecipe({
    parts: {
      root: "",
    },
    variants: {
      active: {
        true: {
          root: "opacity:100",
        },
      },
    },
  });
  const defineCustomRecipe = createDefiner({
    merge: (...inputs) => inputs.join(" > "),
  });
  const custom = defineCustomRecipe({
    parts: {
      root: "",
    },
    variants: {
      size: {
        large: {
          root: "p:4",
        },
      },
    },
  });

  normal({ tone: "neutral" }).icon({ tone: null, className: "color:red" });
  standalone({ active: false }).root({ active: true, className: "opacity:50" });
  custom({ size: "large" }).root({ size: null, className: "p:2" });

  type NormalKeys = Assert<Equal<keyof NormalVariantProps<typeof normal>, "tone">>;
  type StandaloneKeys = Assert<Equal<keyof VariantProps<typeof standalone>, "active">>;
  type CustomKeys = Assert<Equal<keyof VariantProps<typeof custom>, "size">>;
  void (0 as unknown as NormalKeys);
  void (0 as unknown as StandaloneKeys);
  void (0 as unknown as CustomKeys);
}

void assertSourceEntryInference;
