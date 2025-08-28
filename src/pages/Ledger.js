import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

function Ledger() {
  const [entries, setEntries] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchLedger = async () => {
      try {
        const res = await API.get("/ledger");
        setEntries(res.data.entries);
      } catch (err) {
        console.error(err);
        navigate("/");
      }
    };
    fetchLedger();
  }, [navigate]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Ledger</h2>
      {entries.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Delta</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id}>
                <td>{new Date(e.createdAt).toLocaleString()}</td>
                <td style={{ color: e.delta > 0 ? "green" : "red" }}>{e.delta}</td>
                <td>{e.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Ledger;
