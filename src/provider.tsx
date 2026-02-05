import { HeroUIProvider } from "@heroui/system";
import { ToastProvider } from "@heroui/toast";

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <HeroUIProvider>
      <ToastProvider
        placement="top-right"
        toastOffset={24}
        toastProps={{
          timeout: 3000,
          hideIcon: true,
          size: "md",
          classNames: {
            base: "bg-primary border border-default-200/50 shadow-lg rounded-2xl px-6 py-4",
            title: "font-semibold text-lg text-white",
            description: "font-normal text-white/80 text-base",
          },
        }}
      />
      {children}
    </HeroUIProvider>
  );
}
