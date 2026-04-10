import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { loginAPI, registerAPI } from '../utils/api'

export default function AuthPage() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })

  const validateName = (name: string) => {
    const value = name.trim()
    if (!value) return 'Name is required'
    if (value.length < 3 || value.length > 50) return 'Name must be between 3 and 50 characters'
    if (!/^[a-zA-Z][a-zA-Z\s'.-]+$/.test(value)) return 'Use letters, spaces, apostrophes, dots, or hyphens only'
    return ''
  }

  const validateEmail = (email: string) => {
    const value = email.trim()
    if (!value) return 'Email is required'
    if (value.length > 100) return 'Email must be 100 characters or fewer'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address'
    return ''
  }

  const validatePassword = (password: string) => {
    if (!password) return 'Password is required'
    if (password.length < 8 || password.length > 64) return 'Password must be between 8 and 64 characters'
    if (!/[A-Z]/.test(password)) return 'Include at least one uppercase letter'
    if (!/[a-z]/.test(password)) return 'Include at least one lowercase letter'
    if (!/\d/.test(password)) return 'Include at least one number'
    return ''
  }

  const validateConfirmPassword = (password: string, confirmPassword: string) => {
    if (!confirmPassword) return 'Confirm your password'
    if (password !== confirmPassword) return 'Passwords do not match'
    return ''
  }

  const validateForm = () => {
    const nextErrors: Record<string, string> = {}

    if (isLogin) {
      const emailError = validateEmail(formData.email)
      const passwordError = formData.password ? '' : 'Password is required'

      if (emailError) nextErrors.email = emailError
      if (passwordError) nextErrors.password = passwordError
      return nextErrors
    }

    const nameError = validateName(formData.name)
    const emailError = validateEmail(formData.email)
    const passwordError = validatePassword(formData.password)
    const confirmPasswordError = validateConfirmPassword(formData.password, formData.confirmPassword)

    if (nameError) nextErrors.name = nameError
    if (emailError) nextErrors.email = emailError
    if (passwordError) nextErrors.password = passwordError
    if (confirmPasswordError) nextErrors.confirmPassword = confirmPasswordError

    return nextErrors
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const nextErrors = validateForm()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    try {
      if (isLogin) {
        const result = await loginAPI(formData.email.trim(), formData.password)

        if (result.status === 'success' && result.user && result.token) {
          localStorage.setItem('campusmitra_auth', '1')
          localStorage.setItem('campusmitra_token', result.token)
          localStorage.setItem('campusmitra_user', JSON.stringify(result.user))
          navigate('/chat')
          return
        }

        alert('Invalid credentials')
        return
      }

      await registerAPI(formData.name.trim(), formData.email.trim(), formData.password)
      alert('Registration successful. Please sign in.')
      setIsLogin(true)
      setErrors({})
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication failed'
      alert(message)
    }
  }

  return (
    <div className="w-full">
      <Navbar />

      <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <motion.div
            initial={false}
            animate={{ rotateY: isLogin ? 0 : 180 }}
            transition={{ duration: 0.6 }}
            style={{
              transformStyle: 'preserve-3d',
            }}
            className="relative h-[500px]"
          >
            <motion.div
              style={{
                backfaceVisibility: 'hidden',
              }}
              className="absolute w-full"
            >
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-primary-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">CM</span>
                  </div>
                  <h1 className="text-3xl font-bold text-primary-900 mb-2">Welcome Back</h1>
                  <p className="text-gray-600">Sign in to your account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your@email.com"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-900 focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="********"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-900 focus:border-transparent outline-none"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-800 transition mt-6"
                  >
                    Sign In
                  </button>
                </form>

                <p className="text-center text-gray-600 mt-6">
                  Don't have an account?{' '}
                  <button
                    onClick={() => {
                      setIsLogin(false)
                      setErrors({})
                    }}
                    className="text-primary-900 font-semibold hover:underline"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </motion.div>

            <motion.div
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
              className="absolute w-full"
            >
              <div className="bg-white rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-bold text-lg">CM</span>
                  </div>
                  <h1 className="text-3xl font-bold text-primary-900 mb-2">Join Us</h1>
                  <p className="text-gray-600">Create your account</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="your@email.com"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="********"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                    {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
                    <p className="mt-1 text-xs text-gray-500">Use 8-64 characters with uppercase, lowercase, and a number.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock size={20} className="absolute left-3 top-3 text-gray-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="********"
                        className="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none"
                        required
                      />
                    </div>
                    {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-800 transition mt-6"
                  >
                    Sign Up
                  </button>
                </form>

                <p className="text-center text-gray-600 mt-6">
                  Already have an account?{' '}
                  <button
                    onClick={() => {
                      setIsLogin(true)
                      setErrors({})
                    }}
                    className="text-secondary font-semibold hover:underline"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}
