import { Check } from "lucide-react-native";
import type { FC } from "react";
import { View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { messages } from "@/shared/constants/messages.constants";

export const CheckMark: FC = () => (
  <Icon as={Check} className="text-primary-foreground" size={14} />
);

export const Brand: FC = () => (
  <View accessible accessibilityLabel={messages.brand} className="flex-row items-center gap-2.5">
    <View className="size-8 items-center justify-center rounded-[10px] bg-primary">
      <CheckMark />
    </View>
    <Text className="font-serif text-[28px] font-bold tracking-[-1.2px] text-foreground">
      {messages.brand}
    </Text>
  </View>
);
