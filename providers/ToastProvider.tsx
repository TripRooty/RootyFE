import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Animated, Easing, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ToastType = "default" | "success" | "error";
type ToastPosition = "top" | "bottom";
type ShowToastOptions = { message: string; type?: ToastType; duration?: number; position?: ToastPosition };
type ToastItem = Required<ShowToastOptions> & { id: number };

type ToastContextType = {
  showToast: (opts: ShowToastOptions) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

function ToastView({
  message,
  type,
  duration,
  onFinish,
}: {
  message: string;
  type: ToastType;
  duration: number;
  onFinish: () => void;
}) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const [visible, setVisible] = React.useState(true);

  React.useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 160,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [opacity, duration]);

  React.useEffect(() => {
    if (visible) return;
    Animated.timing(opacity, {
      toValue: 0,
      duration: 180,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onFinish();
    });
  }, [visible, opacity, onFinish]);

  const bg =
    type === "success" ? "#10B981"
    : type === "error" ? "#EF4444"
    : "#111827";

  return (
    <Animated.View
      style={{
        opacity,
        marginTop: 8,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        backgroundColor: bg,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
      }}
    >
      <Text style={{ color: "white", fontSize: 15, fontWeight: "600" }}>{message}</Text>
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const insets = useSafeAreaInsets();

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((opts: ShowToastOptions) => {
    const id = Date.now();
    const toast: ToastItem = {
      id,
      message: opts.message,
      type: opts.type ?? "default",
      duration: opts.duration ?? 2000,
      position: opts.position ?? "top",
    };
    setToasts((prev) => [...prev, toast]);
  }, []);

  const value = useMemo<ToastContextType>(() => ({ showToast }), [showToast]);

  const topToasts = toasts.filter(t => t.position === "top");
  const bottomToasts = toasts.filter(t => t.position === "bottom");

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View pointerEvents="box-none" style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}>
        {topToasts.length > 0 && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              top: insets.top + 12,
              left: 0,
              right: 0,
              alignItems: "center",
            }}
          >
            <View style={{ width: "90%", maxWidth: 480 }}>
              {topToasts.map((toast) => (
                <ToastView
                  key={toast.id}
                  message={toast.message}
                  type={toast.type}
                  duration={toast.duration}
                  onFinish={() => remove(toast.id)}
                />
              ))}
            </View>
          </View>
        )}
        {bottomToasts.length > 0 && (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              bottom: insets.bottom + 12,
              left: 0,
              right: 0,
              alignItems: "center",
            }}
          >
            <View style={{ width: "90%", maxWidth: 480 }}>
              {bottomToasts.map((toast) => (
                <ToastView
                  key={toast.id}
                  message={toast.message}
                  type={toast.type}
                  duration={toast.duration}
                  onFinish={() => remove(toast.id)}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
