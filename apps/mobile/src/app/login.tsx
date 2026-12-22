import type { FC } from "react";
import { AccountAccess } from "@/features/auth/components/account-access.component";

const LoginScreen: FC = () => <AccountAccess mode="login" />;

export default LoginScreen;
