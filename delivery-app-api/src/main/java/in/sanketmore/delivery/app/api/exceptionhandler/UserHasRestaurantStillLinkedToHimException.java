package in.sanketmore.delivery.app.api.exceptionhandler;

public class UserHasRestaurantStillLinkedToHimException extends RuntimeException {
    public UserHasRestaurantStillLinkedToHimException(String message) {
        super(message);
    }
}
