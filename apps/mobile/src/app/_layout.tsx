import "../../global.css";
import { PortalHost } from "@rn-primitives/portal";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import type { FC } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { SessionContext } from "@/features/auth/contexts/session.context";
import { useSession } from "@/features/auth/hooks/use-session.hook";
import { messages } from "@/shared/constants/messages.constants";
import { colors } from "@/shared/constants/theme.constants";
import { Screens } from "@/shared/routes";

SplashScreen.preventAutoHideAsync();

const RootLayout: FC = () => {
  const session = useSession();
  const { user } = session.states;

  return (
    <SessionContext value={session}>
      <StatusBar barStyle="dark-content" />
      {user === undefined ? (
        <View className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator accessibilityLabel={messages.auth.loading} color={colors.accent} />
        </View>
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { flex: 1 } }}>
          <Stack.Protected guard={user !== null}>
            <Stack.Screen name={Screens.Tasks} />
          </Stack.Protected>
          <Stack.Protected guard={user === null}>
            <Stack.Screen name={Screens.Login} />
            <Stack.Screen name={Screens.Register} />
          </Stack.Protected>
        </Stack>
      )}
      <PortalHost />
    </SessionContext>
  );
};

export default RootLayout;
