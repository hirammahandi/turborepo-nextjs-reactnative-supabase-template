import { useContext } from "react";
import { SessionContext } from "../contexts/session.context";

export const useSessionContext = () => {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionContext is missing.");
  return session;
};
