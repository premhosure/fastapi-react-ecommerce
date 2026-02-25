import { Link } from "react-router-dom";

export function About() {
  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-yellow-400 to-yellow-500 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-extrabold mb-4">About Shopy</h1>
          <p className="text-xl text-yellow-50 max-w-2xl mx-auto">Your trusted destination for quality products and exceptional service</p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-24">
        <div className="max-w-4xl mx-auto space-y-16">
          {/* Intro */}
          <div className="bg-white rounded-2xl shadow-lg p-10 border-l-4 border-yellow-500">
            <p className="text-gray-700 leading-relaxed text-lg">
              Welcome to <span className="font-bold text-yellow-600 text-xl">Shopy</span>, your ultimate destination for premium online shopping. Founded in 2024, we've committed ourselves to bringing quality products directly to your doorstep with exceptional service.
            </p>
          </div>

          {/* Mission */}
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-4xl font-extrabold text-gray-800 mb-6">Our Mission</h2>
              <p className="text-gray-700 leading-relaxed text-lg">
                To revolutionize the online shopping experience by offering a curated selection of high-quality products, competitive pricing, and unparalleled customer service. We believe in making premium shopping accessible to everyone.
              </p>
            </div>
            <div className="bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-2xl p-10 shadow-lg">
              <p className="text-6xl text-center">🎯</p>
              <p className="text-center text-gray-700 mt-4 font-semibold">Customer-Centric Innovation</p>
            </div>
          </div>

          {/* Why Choose Us */}
          <div>
            <h2 className="text-4xl font-extrabold text-center text-gray-800 mb-12">Why Choose Us?</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">⭐</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">Premium Quality</h3>
                <p className="text-gray-600">Quality products from trusted brands curated just for you</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">🚚</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">Fast Shipping</h3>
                <p className="text-gray-600">Fast and reliable shipping across the country</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">🔒</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">Secure Payments</h3>
                <p className="text-gray-600">100% secure transactions with data protection</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">💬</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">24/7 Support</h3>
                <p className="text-gray-600">Dedicated customer support always there for you</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">↩️</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">Easy Returns</h3>
                <p className="text-gray-600">Hassle-free returns and refunds within 30 days</p>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-8 hover:shadow-2xl transition-all duration-300 border-t-4 border-yellow-500">
                <p className="text-3xl mb-4">🌟</p>
                <h3 className="font-bold text-lg text-gray-800 mb-3">Best Prices</h3>
                <p className="text-gray-600">Competitive pricing with exclusive deals</p>
              </div>
            </div>
          </div>

          {/* Values */}
          <div className="bg-gray-900 text-white rounded-2xl shadow-2xl p-12">
            <h2 className="text-3xl font-extrabold mb-6">Our Core Values</h2>
            <p className="text-gray-300 leading-relaxed text-lg">
              We are committed to <span className="text-yellow-400 font-bold">integrity</span>, <span className="text-yellow-400 font-bold">transparency</span>, and <span className="text-yellow-400 font-bold">customer satisfaction</span>. Every product is carefully selected and every transaction is protected. Your trust is our greatest asset.
            </p>
          </div>

          {/* CTA */}
          <div className="text-center pt-8">
            <Link
              to="/contact"
              className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-10 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl uppercase tracking-widest text-lg transform hover:scale-105"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}