import type { FC } from "react";
import { AccountAccess } from "@/features/auth/components/account-access.component";

const RegisterScreen: FC = () => <AccountAccess mode="register" />;

export default RegisterScreen;
