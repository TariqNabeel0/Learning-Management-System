// Wrapper for UpdateCategoryOrder to fix generated types issue

export function UpdateCategoryOrder(updates: Array<{id: string, order: number}>) {
  // Direct call to window.go without importing the broken generated file
  if (typeof window !== 'undefined' && (window as any).go?.main?.App?.UpdateCategoryOrder) {
    return (window as any).go.main.App.UpdateCategoryOrder(updates);
  }
  throw new Error('Wails runtime not available');
}