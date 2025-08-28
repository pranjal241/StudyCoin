import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [balance, setBalance] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const me = await API.get("/me");
        setUser(me.data.user);
        const wallet = await API.get("/wallet");
        setBalance(wallet.data.balance);
      } catch (err) {
        console.error(err);
        navigate("/");
      }
    };
    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Dashboard</h2>
      {user ? (
        <>
          <p>Welcome, {user.email}</p>
          <p>Wallet Balance: {balance} coins</p>
          <button onClick={handleLogout}>Logout</button>
          <button onClick={() => navigate("/ledger")}>View Ledger</button>

        </>
      ) : (
        <p>Loading...</p>
      )}
    </div>
  );
}

export default Dashboard;
