package in.sanketmore.delivery.app.api.exceptionhandler;

public class UnAuthorizedAccess extends RuntimeException {
    public UnAuthorizedAccess(String message) {
        super(message);
    }
}
