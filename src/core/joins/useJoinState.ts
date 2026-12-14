import type { DigitalJoin } from "./joinDefinitions";
import { useDigitalJoin } from "./useJoins";

export interface JoinStateProps {
  /** High = visible. Without a join the element is always visible. */
  visibleJoin?: DigitalJoin;
  /** High = enabled. Without a join the element is always enabled. */
  enabledJoin?: DigitalJoin;
  /** High = loading spinner. Without a join it never loads. */
  loadingJoin?: DigitalJoin;
}

/** Shared visible / enabled / loading handling for all Cr components */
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
