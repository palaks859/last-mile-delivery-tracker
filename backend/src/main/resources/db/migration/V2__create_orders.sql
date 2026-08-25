CREATE TABLE orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    customer VARCHAR(255) NOT NULL,
    pickup_address VARCHAR(500),
    drop_address VARCHAR(500),
    pickup_zone VARCHAR(100),
    drop_zone VARCHAR(100),
    order_type VARCHAR(50),
    payment_type VARCHAR(50),
    weight DOUBLE PRECISION,
    agent VARCHAR(255),
    status VARCHAR(50),
    value VARCHAR(50)
);