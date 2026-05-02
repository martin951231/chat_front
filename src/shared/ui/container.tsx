import { type ComponentPropsWithoutRef, type ElementType } from "react";

type ContainerProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

export function Container<T extends ElementType = "div">({
  as,
  className,
  ...rest
}: ContainerProps<T>) {
  const Component = as ?? "div";
  const mergedClassName = ["mx-auto w-full max-w-[960px] px-4 sm:px-6", className]
    .filter(Boolean)
    .join(" ");

  return <Component className={mergedClassName} {...rest} />;
}
