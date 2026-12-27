package in.sanketmore.delivery.app.api.exceptionhandler;

public class RestaurantAlreadyExistException extends RuntimeException {
    public RestaurantAlreadyExistException(String message) {
        super(message);
    }
}
