import { useState } from "react";

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // For now, just show success message
    setSubmitted(true);
    setFormData({ name: "", email: "", subject: "", message: "" });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-extrabold mb-4">Contact Us</h1>
          <p className="text-xl text-yellow-50">We're here to help! Get in touch with our team</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-24">
        <div className="max-w-5xl mx-auto">
          {/* Contact Info Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-2xl shadow-lg p-10 text-center hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
              <p className="text-5xl mb-6">📞</p>
              <h3 className="font-bold text-xl text-gray-800 mb-3">Phone</h3>
              <p className="text-gray-600 text-lg">+91 (555) 123-4567</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-10 text-center hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
              <p className="text-5xl mb-6">📧</p>
              <h3 className="font-bold text-xl text-gray-800 mb-3">Email</h3>
              <p className="text-gray-600 text-lg">hello@shopy.com</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-10 text-center hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
              <p className="text-5xl mb-6">📍</p>
              <h3 className="font-bold text-xl text-gray-800 mb-3">Address</h3>
              <p className="text-gray-600 text-lg">123 Shopping Street, India</p>
            </div>
          </div>

          {/* Success Message */}
          {submitted && (
            <div className="mb-8 p-6 bg-green-50 border-2 border-green-400 text-green-700 rounded-2xl font-semibold text-lg shadow-lg">
              ✓ Thank you! We'll get back to you within 24 hours.
            </div>
          )}

          {/* Contact Form */}
          <form onSubmit={handleSubmit} className="bg-white shadow-2xl rounded-2xl p-12 border border-gray-100">
            <h2 className="text-3xl font-extrabold text-gray-800 mb-10">Send us a Message</h2>
            
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <div>
                <label className="block font-bold text-gray-700 mb-3 text-lg">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-3 text-lg">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div className="mb-8">
              <label className="block font-bold text-gray-700 mb-3 text-lg">Subject</label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className="w-full px-5 py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
                placeholder="How can we help you?"
                required
              />
            </div>

            <div className="mb-8">
              <label className="block font-bold text-gray-700 mb-3 text-lg">Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="w-full px-5 py-4 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300 resize-none"
                placeholder="Tell us more details..."
                rows="7"
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl text-lg uppercase tracking-widest transform hover:scale-105"
            >
              Send Message
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
