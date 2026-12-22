export const ClientRoutes = {
  Home: "/",
  Login: "/login",
  Register: "/register",
  Tasks: "/tasks",
} as const;

export type ClientRoute = (typeof ClientRoutes)[keyof typeof ClientRoutes];
