'use client';
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="empty large">
      <p>This page does not exist.</p>
      <Link className="btn primary" to="/markets">
        Back to markets
      </Link>
    </div>
  );
}
