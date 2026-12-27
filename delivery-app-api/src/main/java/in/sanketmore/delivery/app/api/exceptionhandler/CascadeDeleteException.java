package in.sanketmore.delivery.app.api.exceptionhandler;

public class CascadeDeleteException extends RuntimeException {
    public CascadeDeleteException(String message) {
        super(message);
    }
}
