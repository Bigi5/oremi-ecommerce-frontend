import { useEffect, useState } from "react";
import axios from "../api/axios";

const Dashboard = () => {
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get<{ message: string }>("/api/admin/dashboard", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setMessage(res.data.message))
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  return <h1>{message}</h1>;
};

export default Dashboard;
