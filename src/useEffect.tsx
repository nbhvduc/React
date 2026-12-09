import { useState, useEffect } from "react";
import { API_BASE_URL } from "./config";

export function SearchUser() {
  const [search, setSearch] = useState("");
  const [, setUsers] = useState([]);
  const [, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!search.trim()) {
      setUsers([]);
      return;
    }
    async function handleApiSearchUser() {
      setLoading(true);

      try {
        const response = await fetch(`${API_BASE_URL}/users/get_user`, {
          method: "GET",
          headers: {
            "content-type": "application/json",
          },
        });
        const data = await response.json();
        setUsers(data);
        console.log(data);

        if (!response.ok) {
          setErrorMessage(data.detail);
        }
      } catch (error) {
        console.error(error);
        if (error instanceof Error) {
          setErrorMessage(error.message);
        }
      } finally {
        setLoading(false);
      }
    }
    handleApiSearchUser();
  }, [search]);
  console.log(search);

  function handleSearchUser(even: any) {
    setSearch(even.target.value);
  }

  return (
    <div>
      <input value={search} type="text" onChange={handleSearchUser} />
      <div>hien thi user o day</div>

      {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}
    </div>
  );
}
