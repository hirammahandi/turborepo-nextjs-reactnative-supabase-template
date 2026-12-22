import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FC } from "react";
import { Button } from "@/components/ui/button";
import { useSignOut } from "../hooks/use-sign-out.hook";

type SignOutButtonProps = { onSignedOut: () => void };

export const SignOutButton: FC<SignOutButtonProps> = ({ onSignedOut }) => {
  const t = useTranslations("auth");
  const {
    states: { isPending, error },
    actions: { handleSignOut },
  } = useSignOut(onSignedOut);

  return (
    <div className="text-right">
      <Button type="button" size="sm" variant="ghost" onClick={handleSignOut} disabled={isPending}>
        <LogOut />
        {t(isPending ? "loggingOut" : "logout")}
      </Button>
      {error && (
        <p role="alert" className="max-w-xs text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};
