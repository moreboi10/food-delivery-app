import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "./AuthContext.jsx";
import {
  addCartItem,
  addToCart as addCartRequest,
  clearCart as clearCartRequest,
  getCart,
  getCartSummary,
  removeCartItem,
  removeFromCart as removeCartRequest,
  updateCartItemQuantity,
  updateQuantity as updateCartRequest,
} from "../services/cartService.js";

const CartContext = createContext(null);

function replayPendingChanges(items, pendingChanges) {
  return pendingChanges.reduce(
    (currentItems, change) => change.apply(currentItems),
    items,
  );
}

function mutationErrorMessage(action, error) {
  const detail = error?.message ? ` ${error.message}` : "";
  return `${action} Your previous cart state has been restored.${detail}`;
}

export function CartProvider({ children }) {
  const navigate = useNavigate();
  const { isAuthenticated, role, roleLoading, token } = useAuth();
  const cartOwner =
    isAuthenticated && !roleLoading && role === "USER" ? token : null;
  const [cartState, setCartState] = useState({ owner: null, items: [] });
  const [loadedOwner, setLoadedOwner] = useState(null);
  const [syncState, setSyncState] = useState({ owner: null, count: 0 });
  const [refreshState, setRefreshState] = useState({ owner: null, count: 0 });
  const cartStateRef = useRef(cartState);
  const canonicalCartRef = useRef({ owner: null, items: [] });
  const pendingChangesRef = useRef([]);
  const mutationQueueRef = useRef(Promise.resolve());
  const mutationIdRef = useRef(0);
  const pendingMutationCountRef = useRef(0);
  const sessionGenerationRef = useRef(0);
  const refreshIdRef = useRef(0);

  const items = useMemo(
    () =>
      cartOwner && cartState.owner === cartOwner ? cartState.items : [],
    [cartOwner, cartState],
  );
  const loading = Boolean(
    isAuthenticated &&
      (roleLoading ||
        (cartOwner &&
          (loadedOwner !== cartOwner ||
            (refreshState.owner === cartOwner && refreshState.count > 0)))),
  );
  const syncing = Boolean(
    cartOwner &&
      syncState.owner === cartOwner &&
      syncState.count > 0,
  );

  const setCartItems = useCallback((owner, nextItems) => {
    const nextState = { owner, items: nextItems };
    cartStateRef.current = nextState;
    setCartState(nextState);
  }, []);

  useEffect(() => {
    const generation = ++sessionGenerationRef.current;
    refreshIdRef.current += 1;
    canonicalCartRef.current = { owner: cartOwner, items: [] };
    pendingChangesRef.current = [];
    pendingMutationCountRef.current = 0;
    mutationQueueRef.current = Promise.resolve();

    if (!cartOwner) {
      return undefined;
    }

    let active = true;
    const requestId = refreshIdRef.current;
    getCart()
      .then((cart) => {
        if (
          active &&
          generation === sessionGenerationRef.current &&
          requestId === refreshIdRef.current
        ) {
          canonicalCartRef.current = { owner: cartOwner, items: cart.items };
          setCartItems(
            cartOwner,
            replayPendingChanges(cart.items, pendingChangesRef.current),
          );
          setLoadedOwner(cartOwner);
        }
      })
      .catch((error) => {
        if (
          active &&
          generation === sessionGenerationRef.current &&
          requestId === refreshIdRef.current
        ) {
          setLoadedOwner(cartOwner);
          toast.error(
            `Unable to load your cart.${error?.message ? ` ${error.message}` : ""}`,
          );
        }
      });

    return () => {
      active = false;
    };
  }, [cartOwner, setCartItems]);

  useEffect(() => {
    const clearInMemoryCart = () => {
      sessionGenerationRef.current += 1;
      refreshIdRef.current += 1;
      canonicalCartRef.current = { owner: null, items: [] };
      pendingChangesRef.current = [];
      pendingMutationCountRef.current = 0;
      mutationQueueRef.current = Promise.resolve();
      setCartItems(null, []);
      setLoadedOwner(null);
      setSyncState({ owner: null, count: 0 });
      setRefreshState({ owner: null, count: 0 });
    };

    window.addEventListener("foodies:logout", clearInMemoryCart);
    return () =>
      window.removeEventListener("foodies:logout", clearInMemoryCart);
  }, [setCartItems]);

  const refreshCart = useCallback(async () => {
    if (!cartOwner) {
      return [];
    }

    const generation = sessionGenerationRef.current;
    const requestId = ++refreshIdRef.current;
    setRefreshState((current) => ({
      owner: cartOwner,
      count: current.owner === cartOwner ? current.count + 1 : 1,
    }));

    try {
      const cart = await getCart();
      if (
        generation === sessionGenerationRef.current &&
        requestId === refreshIdRef.current
      ) {
        canonicalCartRef.current = { owner: cartOwner, items: cart.items };
        setCartItems(
          cartOwner,
          replayPendingChanges(cart.items, pendingChangesRef.current),
        );
        setLoadedOwner(cartOwner);
      }
      return cart.items;
    } catch (error) {
      if (
        generation === sessionGenerationRef.current &&
        requestId === refreshIdRef.current
      ) {
        toast.error(
          `Unable to refresh your cart.${error?.message ? ` ${error.message}` : ""}`,
        );
      }
      throw error;
    } finally {
      if (generation === sessionGenerationRef.current) {
        setRefreshState((current) => ({
          owner: cartOwner,
          count:
            current.owner === cartOwner
              ? Math.max(0, current.count - 1)
              : 0,
        }));
      }
    }
  }, [cartOwner, setCartItems]);

  const runOptimisticMutation = useCallback(
    ({ apply, request, failureMessage }) => {
      if (!cartOwner) {
        navigate("/login", { replace: true });
        return Promise.resolve(false);
      }

      const generation = sessionGenerationRef.current;
      const currentItems =
        cartStateRef.current.owner === cartOwner
          ? cartStateRef.current.items
          : [];
      let optimisticItems;
      try {
        optimisticItems = apply(currentItems);
      } catch (error) {
        toast.error(error?.message || "Unable to update your cart.");
        return Promise.resolve(false);
      }

      const id = ++mutationIdRef.current;
      pendingChangesRef.current = [
        ...pendingChangesRef.current,
        { id, apply },
      ];
      setCartItems(cartOwner, optimisticItems);
      pendingMutationCountRef.current += 1;
      setSyncState({ owner: cartOwner, count: pendingMutationCountRef.current });

      const mutation = mutationQueueRef.current.then(async () => {
        if (generation !== sessionGenerationRef.current) {
          return false;
        }

        try {
          const cart = await request();
          if (generation === sessionGenerationRef.current) {
            refreshIdRef.current += 1;
            canonicalCartRef.current = { owner: cartOwner, items: cart.items };
            pendingChangesRef.current = pendingChangesRef.current.filter(
              (change) => change.id !== id,
            );
            setCartItems(
              cartOwner,
              replayPendingChanges(
                canonicalCartRef.current.items,
                pendingChangesRef.current,
              ),
            );
            setLoadedOwner(cartOwner);
          }
          return true;
        } catch (error) {
          if (generation === sessionGenerationRef.current) {
            pendingChangesRef.current = pendingChangesRef.current.filter(
              (change) => change.id !== id,
            );
            setCartItems(
              cartOwner,
              replayPendingChanges(
                canonicalCartRef.current.items,
                pendingChangesRef.current,
              ),
            );
            setLoadedOwner(cartOwner);
            toast.error(mutationErrorMessage(failureMessage, error));
          }
          return false;
        } finally {
          if (generation === sessionGenerationRef.current) {
            pendingMutationCountRef.current = Math.max(
              0,
              pendingMutationCountRef.current - 1,
            );
            setSyncState({
              owner: cartOwner,
              count: pendingMutationCountRef.current,
            });
          }
        }
      });

      mutationQueueRef.current = mutation.then(
        () => undefined,
        () => undefined,
      );
      return mutation;
    },
    [cartOwner, navigate, setCartItems],
  );

  const addToCart = useCallback(
    (food, quantity = 1) => {
      const foodId = food?.id ?? food?.foodId;
      return runOptimisticMutation({
        apply: (currentItems) => addCartItem(currentItems, food, quantity),
        request: () => addCartRequest(foodId, quantity),
        failureMessage: "Unable to add this item to your cart.",
      });
    },
    [runOptimisticMutation],
  );

  const removeFromCart = useCallback(
    (foodId) =>
      runOptimisticMutation({
        apply: (currentItems) => removeCartItem(currentItems, foodId),
        request: () => removeCartRequest(foodId),
        failureMessage: "Unable to remove this item from your cart.",
      }),
    [runOptimisticMutation],
  );

  const updateQuantity = useCallback(
    (foodId, quantity) =>
      runOptimisticMutation({
        apply: (currentItems) =>
          updateCartItemQuantity(currentItems, foodId, quantity),
        request: () => updateCartRequest(foodId, quantity),
        failureMessage: "Unable to update this item's quantity.",
      }),
    [runOptimisticMutation],
  );

  const clearCart = useCallback(
    () =>
      runOptimisticMutation({
        apply: () => [],
        request: clearCartRequest,
        failureMessage: "Unable to clear your cart.",
      }),
    [runOptimisticMutation],
  );

  const summary = useMemo(() => getCartSummary(items), [items]);

  const value = useMemo(
    () => ({
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalItems: summary.totalItems,
      subtotal: summary.subtotal,
      deliveryFee: summary.deliveryFee,
      total: summary.total,
      loading,
      syncing,
      refreshCart,
    }),
    [
      items,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      summary,
      loading,
      syncing,
      refreshCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
