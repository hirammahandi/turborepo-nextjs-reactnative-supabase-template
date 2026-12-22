import type { FC } from "react";
import { View } from "react-native";
import { Brand } from "@/components/brand.component";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { messages } from "@/shared/constants/messages.constants";
import { useSessionContext } from "../hooks/use-session-context.hook";

export const AccountHeader: FC = () => {
  const session = useSessionContext();
  if (!session.states.user) return null;
  const {
    states: { error, isSigningOut },
    actions: { handleSignOut },
  } = session;

  return (
    <View className="border-b border-border py-2.5">
      <View className="flex-row flex-wrap items-center justify-between">
        <Brand />
        <Button variant="ghost" disabled={isSigningOut} onPress={handleSignOut}>
          <Text>{messages.auth.signOut}</Text>
        </Button>
      </View>
      {error && (
        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
          {error}
        </Text>
      )}
    </View>
  );
};
