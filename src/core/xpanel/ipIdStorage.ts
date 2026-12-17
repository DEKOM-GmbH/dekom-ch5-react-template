// The IPID picker keeps the selected IPID for each XPanel environment in localStorage.
// Thus, a colleague on XPanel 0x04 keeps 0x04 after a reload.

const storageKey = (environmentName: string) =>
  `dekom.xpanel.${environmentName}.ipId`;

export function readStoredIpId(
  environmentName: string,
  allowedIpIds: string[],
): string {
  const storedIpId = window.localStorage.getItem(storageKey(environmentName));
  return storedIpId && allowedIpIds.includes(storedIpId)
    ? storedIpId
    : allowedIpIds[0];
}

export function storeIpId(environmentName: string, ipId: string) {
  window.localStorage.setItem(storageKey(environmentName), ipId);
}
