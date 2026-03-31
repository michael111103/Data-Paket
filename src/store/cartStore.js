// store/cartStore.js
import { create } from 'zustand';

const useCartStore = create((set, get) => ({
  selectedPackage: null,
  isCheckingOut: false, // Prevents double-click race condition

  selectPackage: (pkg) => set({ selectedPackage: pkg }),

  clearCart: () => set({ selectedPackage: null }),

  // Race condition prevention: if already checking out, reject
  startCheckout: () => {
    if (get().isCheckingOut) return false;
    set({ isCheckingOut: true });
    return true;
  },

  finishCheckout: () => set({ isCheckingOut: false }),
}));

export default useCartStore;
