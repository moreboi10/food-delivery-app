package in.sanketmore.delivery.app.api.config;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class RazorpayConfigTest {

    @Test
    void rejectsMissingRazorpaySecret() {
        assertThatThrownBy(() -> new RazorpayConfig().razorpayClient("rzp_test_key", " "))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("RAZORPAY_KEY_SECRET");
    }
}
