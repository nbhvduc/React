import { useUser } from "../context/userProvider";
import { Home } from "../Home/home";
import { HomeAdmin } from "./homeAdmin";

export function HomePage() {
  const { user } = useUser();

  return user?.role === "admin" ? <HomeAdmin /> : <Home />;
}
