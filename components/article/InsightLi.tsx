import { Children, isValidElement, type LiHTMLAttributes, type ReactNode } from "react"

const NATIVE_BULLET = /^[★☆✦✧•●○◆◇▪▫■□▶▷]/

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join("")
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return Children.toArray(node).map(textOf).join("")
}

export function InsightLi({ children, className, ...props }: LiHTMLAttributes<HTMLLIElement>) {
  const native = NATIVE_BULLET.test(textOf(children).trim())
  const nextClass = [className, native ? "insight-native-bullet" : ""].filter(Boolean).join(" ")

  return (
    <li {...props} className={nextClass || undefined}>
      {children}
    </li>
  )
}
