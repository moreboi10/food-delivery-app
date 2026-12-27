
import { useRef } from "react";
import emailjs from "@emailjs/browser";
import "./Contact.css";

const Contact = () => {
  const form = useRef();

  const sendEmail = (e) => {
    e.preventDefault();

    emailjs
      .sendForm(
        "service_nbqcas8",
        "template_uiqdqs4",
        form.current,
        {
          publicKey: "Fu9fGb7Ko5-VAx6wH",
        }
      )
      .then(
        () => {
          alert("Message sent successfully!");
          form.current.reset();
        },
        (error) => {
          console.error("EmailJS Error:", error);
          alert("Failed to send message. Please try again.");
        }
      );
  };

  return (
    <section className="py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8">

            <div className="contact-form p-4 p-md-5 shadow-sm">

              <h2 className="text-center mb-4">
                Get in Touch
              </h2>

              <form ref={form} onSubmit={sendEmail}>

                <div className="row g-3">

                  {/* First Name */}
                  <div className="col-md-6">
                    <label htmlFor="from_firstName">
                      First Name
                    </label>

                    <input
                      type="text"
                      id="from_firstName"
                      name="from_firstName"
                      className="form-control custom-input"
                      placeholder="First Name"
                      required
                    />
                  </div>

                  {/* Last Name */}
                  <div className="col-md-6">
                    <label htmlFor="from_lastName">
                      Last Name
                    </label>

                    <input
                      type="text"
                      id="from_lastName"
                      name="from_lastName"
                      className="form-control custom-input"
                      placeholder="Last Name"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="col-12">
                    <label htmlFor="email">
                      Email Address
                    </label>

                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="form-control custom-input"
                      placeholder="Email Address"
                      required
                    />
                  </div>

                  {/* Message */}
                  <div className="col-12">
                    <label htmlFor="message">
                      Message
                    </label>

                    <textarea
                      id="message"
                      name="message"
                      className="form-control custom-input"
                      rows="5"
                      placeholder="Your Message"
                      required
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div className="col-12">
                    <button
                      className="btn btn-primary w-100 py-3"
                      type="submit"
                    >
                      Send Message
                    </button>
                  </div>

                </div>

              </form>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
