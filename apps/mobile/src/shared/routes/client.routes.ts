export const Screens = {
  Tasks: "index",
  Login: "login",
  Register: "register",
} as const;

export const ClientRoutes = {
  Tasks: "/",
  Login: `/${Screens.Login}`,
  Register: `/${Screens.Register}`,
} as const;
