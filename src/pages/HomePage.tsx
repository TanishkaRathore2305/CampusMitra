import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronDown, MessageSquare, Zap, Shield, Users } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

export default function HomePage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null)

  const features = [
    {
      icon: MessageSquare,
      title: 'Instant Responses',
      description: 'Get answers to campus queries within seconds',
    },
    {
      icon: Zap,
      title: 'Always Available',
      description: '24/7 campus information at your fingertips',
    },
    {
      icon: Shield,
      title: 'Reliable Info',
      description: 'Accurate and up-to-date campus details',
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Connect with other students and staff',
    },
  ]

  const faqs = [
    {
      question: 'What programs does the campus offer?',
      answer: 'We offer undergraduate and graduate programs in Engineering, Science, and Management disciplines.',
    },
    {
      question: 'How much is the fee per year?',
      answer: 'Fee varies by program. B.Tech costs 8 lakhs, MBA costs 12 lakhs, and B.Sc costs 2 lakhs per year.',
    },
    {
      question: 'What is the placement rate?',
      answer: 'Our campus has a 95% placement rate with an average package of 8.5 LPA and highest package of 28 LPA.',
    },
    {
      question: 'Is hostel accommodation available?',
      answer: 'Yes, we provide hostel accommodation for 500 students with modern facilities at 1.5 lakhs per year.',
    },
    {
      question: 'What are the admission requirements?',
      answer: 'Candidates must have passed 10+2 with minimum 60% marks and qualify in JEE Main or State CET.',
    },
  ]

  return (
    <div className="w-full">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary-900 to-primary-800 text-white py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Welcome to CampusMitra
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Your instant campus information assistant. Get answers about courses, fees, placements, and more!
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                to="/auth"
                className="bg-blue-300 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-600 transition"
              >
                Start Chatting
              </Link>
              <Link
                to="/auth"
                className="bg-white text-blue-900 px-8 py-3 rounded-lg font-semibold hover:bg-blue-100 transition"
              >
                Sign In
              </Link>
            </div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div
            className="mt-12"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown size={32} className="mx-auto text-blue-100" />
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-primary-900 mb-4">Why CampusMitra?</h2>
            <p className="text-gray-600 text-lg">
              Everything you need to know about campus in one place
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="p-6 bg-blue-50 rounded-xl border border-blue-100 hover:border-primary-900 hover:shadow-lg transition"
                >
                  <Icon size={32} className="text-primary-900 mb-4" />
                  <h3 className="text-xl font-semibold text-primary-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 px-4 bg-blue-50">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-primary-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-600">
              Have questions? We have answers
            </p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
                className="bg-white rounded-lg border border-gray-200 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className="w-full px-6 py-4 flex justify-between items-center hover:bg-blue-50 transition"
                >
                  <span className="text-lg font-semibold text-primary-900 text-left">
                    {faq.question}
                  </span>
                  <ChevronDown
                    size={24}
                    className={`text-primary-900 transition-transform ${
                      openFAQ === index ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openFAQ === index && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    transition={{ duration: 0.3 }}
                    className="px-6 py-4 border-t border-gray-200 bg-blue-50"
                  >
                    <p className="text-gray-700">{faq.answer}</p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl font-bold text-primary-900 mb-4">Get Started Today</h2>
            <p className="text-gray-600 text-lg mb-8">
              Join thousands of students who are already using CampusMitra
            </p>
            <Link
              to="/auth"
              className="inline-block bg-blue-900 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-800 transition"
            >
              Start Your Journey
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

