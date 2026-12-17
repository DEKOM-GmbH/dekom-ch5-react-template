import type { DigitalJoin } from "./joinDefinitions";
import { useDigitalJoin } from "./useJoins";

export interface JoinStateProps {
  /** High = visible. If there is no join, the element is always visible. */
  visibleJoin?: DigitalJoin;
  /** High = enabled. If there is no join, the element is always enabled. */
  enabledJoin?: DigitalJoin;
  /** High = loading spinner. If there is no join, the element does not show the spinner. */
  loadingJoin?: DigitalJoin;
}

/** Shared visible / enabled / loading logic for all Cr components */
export function useJoinState({
  visibleJoin,
  enabledJoin,
  loadingJoin,
}: JoinStateProps) {
  const visible = useDigitalJoin(visibleJoin);
  const enabled = useDigitalJoin(enabledJoin);
  const loading = useDigitalJoin(loadingJoin);

  return {
    isVisible: visibleJoin ? visible.value : true,
    isEnabled: enabledJoin ? enabled.value : true,
    isLoading: loadingJoin ? loading.value : false,
  };
}
