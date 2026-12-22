import { styled } from "nativewind";
import type { FC } from "react";
import { Controller } from "react-hook-form";
import { ActivityIndicator, KeyboardAvoidingView, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Brand } from "@/components/brand.component";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";
import { messages } from "@/shared/constants/messages.constants";
import { colors } from "@/shared/constants/theme.constants";
import { translateAuthError } from "@/shared/messages";
import { useAccountAccess } from "../hooks/use-account-access.hook";

const ScreenSafeArea = styled(SafeAreaView);

type AccountAccessProps = { mode: Parameters<typeof useAccountAccess>[0] };

const fieldError = (message?: string) => {
  if (!message) return messages.validation.fallback;
  return Object.hasOwn(messages.validation, message)
    ? messages.validation[message as keyof typeof messages.validation]
    : messages.validation.fallback;
};

export const AccountAccess: FC<AccountAccessProps> = ({ mode }) => {
  const {
    states: { form, isPending, error, needsConfirmation },
    actions: { handleSwitchMode, handleBackToLogin, handleFocusPassword, handleSubmit },
  } = useAccountAccess(mode);
  const copy = messages.auth[mode];
  const translatedError = translateAuthError(error);
  return (
    <ScreenSafeArea className="flex-1 bg-background">
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          contentContainerClassName="mx-auto w-full max-w-[500px] flex-grow px-6"
          keyboardShouldPersistTaps="handled"
        >
          <View className="border-b border-border py-5">
            <Brand />
          </View>
          <View className="flex-grow justify-center gap-8 pt-10 pb-16">
            <Text variant="h1" className="text-left font-serif text-[44px] tracking-[-1.7px]">
              {needsConfirmation ? messages.auth.confirmation : copy.title}
              <Text className="text-primary">.</Text>
            </Text>
            {needsConfirmation ? (
              <View className="gap-5">
                <Text
                  accessibilityRole="alert"
                  className="text-base leading-6 text-muted-foreground"
                >
                  {messages.auth.confirmationDetail}
                </Text>
                <Button onPress={handleBackToLogin}>
                  <Text>{messages.auth.backToLogin}</Text>
                </Button>
              </View>
            ) : (
              <View className="gap-5">
                <Controller
                  name="email"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <View className="gap-2">
                      <Label nativeID={`${field.name}-label`}>{messages.auth.email}</Label>
                      <Input
                        nativeID={field.name}
                        accessibilityLabelledBy={`${field.name}-label`}
                        ref={field.ref}
                        value={field.value}
                        onChangeText={field.onChange}
                        onBlur={field.onBlur}
                        editable={!isPending}
                        accessibilityLabel={messages.auth.email}
                        placeholder={messages.auth.emailExample}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="email"
                        keyboardType="email-address"
                        returnKeyType="next"
                        submitBehavior="submit"
                        onSubmitEditing={handleFocusPassword}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                          {fieldError(fieldState.error?.message)}
                        </Text>
                      )}
                    </View>
                  )}
                />
                <Controller
                  name="password"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <View className="gap-2">
                      <Label nativeID={`${field.name}-label`}>{messages.auth.password}</Label>
                      <Input
                        nativeID={field.name}
                        accessibilityLabelledBy={`${field.name}-label`}
                        ref={field.ref}
                        value={field.value}
                        onChangeText={field.onChange}
                        onBlur={field.onBlur}
                        editable={!isPending}
                        accessibilityLabel={messages.auth.password}
                        placeholder={messages.auth.passwordHint}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        secureTextEntry
                        returnKeyType="go"
                        onSubmitEditing={handleSubmit}
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                          {fieldError(fieldState.error?.message)}
                        </Text>
                      )}
                    </View>
                  )}
                />
                {translatedError && (
                  <Text accessibilityRole="alert" className="text-[15px] text-destructive">
                    {translatedError}
                  </Text>
                )}
                <Button disabled={isPending} onPress={handleSubmit}>
                  {isPending ? (
                    <ActivityIndicator color={colors.contrast} />
                  ) : (
                    <Text>{copy.submit}</Text>
                  )}
                </Button>
                <View className="flex-row flex-wrap items-center justify-center gap-1">
                  <Text className="text-base text-muted-foreground">{copy.prompt}</Text>
                  <Button variant="link" disabled={isPending} onPress={handleSwitchMode}>
                    <Text>{copy.alternative}</Text>
                  </Button>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenSafeArea>
  );
};
