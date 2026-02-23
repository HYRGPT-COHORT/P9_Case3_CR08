import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-sm-10 col-md-8 col-lg-6">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4 p-md-5 text-center">
                <div className="display-1 fw-bold text-primary mb-2">404</div>
                <h1 className="h4 fw-semibold mb-2">Page not found</h1>
                <p className="text-secondary mb-4">
                  The page you’re looking for doesn’t exist or was moved.
                </p>

                <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
                  <Link to="/" className="btn btn-primary px-4">
                    Go back home
                  </Link>
                  <Link to={-1} className="btn btn-outline-secondary px-4">
                    Go back
                  </Link>
                </div>

                <hr className="my-4" />

                <small className="text-muted">
                  Check the URL for typos, then try again.
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}