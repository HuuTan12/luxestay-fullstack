import React from "react";
import { Row, Col } from "react-bootstrap";

function RoomSkeletonGrid({ count = 8 }) {
  return (
    <Row xs={1} sm={2} md={3} lg={4} className="g-4">
      {Array.from({ length: count }).map((_, idx) => (
        <Col key={idx}>
          <div className="skeleton-card">
            <div className="skeleton-box skeleton-img mb-3"></div>
            <div className="skeleton-box skeleton-line w-75 mb-2"></div>
            <div className="skeleton-box skeleton-line w-50 mb-2"></div>
            <div className="skeleton-box skeleton-line w-40"></div>
          </div>
        </Col>
      ))}
    </Row>
  );
}

export default RoomSkeletonGrid;
