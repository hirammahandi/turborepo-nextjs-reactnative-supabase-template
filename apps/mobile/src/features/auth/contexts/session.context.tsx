import { createContext } from "react";
import type { useSession } from "../hooks/use-session.hook";

export const SessionContext = createContext<ReturnType<typeof useSession> | null>(null);
