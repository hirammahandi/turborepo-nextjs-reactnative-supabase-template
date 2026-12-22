import type { LucideIcon, LucideProps } from "lucide-react-native";
import { styled } from "nativewind";
import { useTextClass } from "@/components/ui/text";
import { cn } from "@/lib/utils";

type IconProps = LucideProps & {
  as: LucideIcon;
};

function IconImpl({ as: IconComponent, ...props }: IconProps) {
  return <IconComponent {...props} />;
}

const StyledIcon = styled(IconImpl, {
  className: {
    target: "style",
    nativeStyleMapping: {
      height: "size",
      width: "size",
      color: true,
    },
  },
});

export const Icon = ({ as: IconComponent, className, size = 14, ...props }: IconProps) => {
  const textClass = useTextClass();
  return (
    <StyledIcon
      as={IconComponent}
      className={cn("text-foreground", textClass, className)}
      size={size}
      {...props}
    />
  );
};
