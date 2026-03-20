import { useState } from "react";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");

  // 🔐 LOGIN
  const login = async () => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.token) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      setUser(data.user);
      setMsg("Login Successful ✅");
    } else {
      setMsg(data.msg);
    }
  };

  // 👤 GET PROFILE
  const getProfile = async () => {
    const res = await fetch("/api/users/me", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();
    setUser(data);
  };

  // 👥 GET USERS (ADMIN ROUTE)
  const getUsers = async () => {
    const res = await fetch("/api/users", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await res.json();

    if (res.status === 403) {
      setMsg("❌ Forbidden (RBAC working)");
    } else {
      setUsers(data);
      setMsg("Users fetched ✅");
    }
  };

  // 🚪 LOGOUT
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setUsers([]);
    setMsg("Logged out");
  };

  // 🔴 LOGIN SCREEN
  if (!token) {
    return (
      <div style={{ padding: "20px" }}>
        <h2>Login</h2>

        <input
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        <button onClick={login}>Login</button>

        <p>{msg}</p>
      </div>
    );
  }

  // 🟢 DASHBOARD
  return (
    <div style={{ padding: "20px" }}>
      <h1>SMARTWARD Dashboard</h1>

      <p><b>Role:</b> {user?.role}</p>

      <button onClick={getProfile}>Get My Profile</button>
      <button onClick={logout}>Logout</button>

      <br /><br />

      {/* 🔥 RBAC UI */}
      {user?.role !== "USER" && (
        <button onClick={getUsers}>Get All Users</button>
      )}

      <p>{msg}</p>

      <ul>
        {users.map((u) => (
          <li key={u._id}>
            {u.name} - {u.role}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;