package in.sanketmore.delivery.app.api.exceptionhandler;

public class UserOrdersPending extends RuntimeException {
    public UserOrdersPending(String message) {
        super(message);
    }
}
