package in.sanketmore.delivery.app.api.restaurant.service;

import in.sanketmore.delivery.app.api.restaurant.entity.RestaurantStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalTime;
import java.time.ZoneId;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RestaurantServiceImplTest {

    private final RestaurantServiceImpl service = new RestaurantServiceImpl(null, null, null, null);

    @Test
    void equalOpenAndCloseTimesMeanOpenAllDay() {
        assertEquals(RestaurantStatus.OPEN, service.computeLiveStatus("09:00", "09:00"));
    }

    @Test
    void sameDayHoursReflectCurrentIndiaTime() {
        LocalTime now = LocalTime.now(ZoneId.of("Asia/Kolkata"));
        RestaurantStatus expected = now.isBefore(LocalTime.of(23, 59))
                ? RestaurantStatus.OPEN
                : RestaurantStatus.CLOSED;

        assertEquals(expected, service.computeLiveStatus("00:00", "23:59"));
    }

    @Test
    void overnightHoursReflectCurrentIndiaTime() {
        LocalTime now = LocalTime.now(ZoneId.of("Asia/Kolkata"));
        LocalTime open = LocalTime.of(18, 0);
        LocalTime close = LocalTime.of(2, 0);
        RestaurantStatus expected = !now.isBefore(open) || now.isBefore(close)
                ? RestaurantStatus.OPEN
                : RestaurantStatus.CLOSED;

        assertEquals(expected, service.computeLiveStatus("18:00", "02:00"));
    }
}
