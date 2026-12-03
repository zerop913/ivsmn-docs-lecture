import { useMDXComponents as getDocsMDXComponents } from "nextra-theme-docs";
import type { MDXComponents } from "nextra/mdx-components";
import { JsSandbox } from "./src/components/js-sandbox";

export function useMDXComponents(components: MDXComponents) {
  return getDocsMDXComponents({ JsSandbox, ...components });
}
