package in.sanketmore.delivery.app.api.restaurant.entity;

public enum RestaurantStatus {
    OPEN,               // Currently operating
    CLOSED,             // Closed for today / outside operating hours
    TEMPORARILY_CLOSED, // Closed for a temporary period
    PERMANENTLY_CLOSED, // Business has shut down permanently
    UNDER_MAINTENANCE,  // Temporarily unavailable due to maintenance
    BUSY,               // Operating but experiencing high demand
    NOT_ACCEPTING_ORDERS // Operating but not accepting online orders
}
