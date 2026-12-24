import { Link } from "react-router-dom";
import "./AdminDashboard.css";

export default function AdminDashboard() {
  return (
    <main className="admin-dashboard">
      <div className="admin-dashboard__content">
        <header className="admin-dashboard__header">
          <p>Administration</p>
          <h1>Dashboard</h1>
        </header>

        <section className="admin-dashboard__section" aria-labelledby="admin-operations-title">
          <h2 id="admin-operations-title">Store operations</h2>
          <Link className="admin-dashboard__link" to="/admin/delivery">
            <span>
              <strong>Delivery management</strong>
              <small>Assign orders to delivery personnel.</small>
            </span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
