package in.sanketmore.delivery.app.api.exceptionhandler;

public class RestaurantDoesNotExist extends RuntimeException {
    public RestaurantDoesNotExist(String message) {
        super(message);
    }
}
