import { Button, type ButtonProps } from "@heroui/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTheme } from "./themeStore";

/** Icon button that switches between light and dark. It shows the mode that it switches to. */
export function ThemeToggleButton(props: Omit<ButtonProps, "onPress">) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      isIconOnly
      aria-label={isDark ? "Helles Design" : "Dunkles Design"}
      {...props}
      onPress={toggleTheme}
    >
      <HugeiconsIcon icon={isDark ? Sun03Icon : Moon02Icon} size={30} />
    </Button>
  );
}
