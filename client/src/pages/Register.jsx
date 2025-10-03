import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../redux/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

export default function Register() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);

  const onSubmit = async (data) => {
  try {
    // dispatch register
    const res = await dispatch(
      registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      })
    );

    if (res?.meta?.requestStatus === 'fulfilled') {
      toast.success("Registration successful 🎉");
      navigate('/');
    } else {
      toast.error(res?.payload?.message || "Registration failed ❌");
    }
  } catch (err) {
    toast.error("Something went wrong! ⚠️");
  }
};


  const password = watch('password', '');

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-tr from-indigo-100 via-white to-rose-100 p-6 rounded-lg">
      <div className="w-full max-w-md">
        {/* Gradient border wrapper */}
        <div className="p-[2px] bg-gradient-to-tr from-indigo-400 via-rose-300 to-purple-400 rounded-2xl shadow-xl">
          {/* Inner box */}
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="mb-6 text-center">
              <h2 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-600 to-rose-500 bg-clip-text text-transparent">
                Welcome 👋
              </h2>
              <h3 className="text-xl font-semibold mt-2">Create an account</h3>
              <p className="text-sm text-gray-500 mt-1">Join Mini E-Commerce — manage products, checkout faster and more.</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div>
                <label className="text-sm font-medium text-gray-700">Full name</label>
                <input
                  {...register('name', { required: 'Name is required' })}
                  className={`mt-1 w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.name ? 'border-rose-400 ring-rose-100' : 'border-gray-200 ring-indigo-100'}`}
                  placeholder="Your name"
                  autoComplete="name"
                />
                {errors.name && <p className="text-sm text-rose-600 mt-1">{errors.name.message}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="text-sm font-medium text-gray-700">Email</label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email' }
                  })}
                  className={`mt-1 w-full p-3 border rounded-lg focus:outline-none focus:ring-2 ${errors.email ? 'border-rose-400 ring-rose-100' : 'border-gray-200 ring-indigo-100'}`}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email && <p className="text-sm text-rose-600 mt-1">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="text-sm font-medium text-gray-700">Password</label>
                <div className="mt-1 relative">
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Min 6 characters' }
                    })}
                    type={showPwd ? 'text' : 'password'}
                    className={`w-full p-3 border rounded-lg pr-12 focus:outline-none focus:ring-2 ${errors.password ? 'border-rose-400 ring-rose-100' : 'border-gray-200 ring-indigo-100'}`}
                    placeholder="Create a password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showPwd ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && <p className="text-sm text-rose-600 mt-1">{errors.password.message}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-sm font-medium text-gray-700">Confirm password</label>
                <div className="mt-1 relative">
                  <input
                    {...register('confirmPassword', {
                      required: 'Please confirm password',
                      validate: value => value === password || 'Passwords do not match'
                    })}
                    type={showConfirm ? 'text' : 'password'}
                    className={`w-full p-3 border rounded-lg pr-12 focus:outline-none focus:ring-2 ${errors.confirmPassword ? 'border-rose-400 ring-rose-100' : 'border-gray-200 ring-indigo-100'}`}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                  >
                    {showConfirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-sm text-rose-600 mt-1">{errors.confirmPassword.message}</p>}
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="w-4 h-4" />
                  Accept terms
                </label>
                <Link to="/login" className="text-indigo-600 hover:underline">Already have an account?</Link>
              </div>

              {error && <div className="text-sm text-rose-600">{error}</div>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-rose-500 text-white font-semibold hover:opacity-90 disabled:opacity-60 transition"
              >
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>

            <div className="mt-5 text-center text-sm text-gray-500">
              By creating an account you agree to our <span className="text-indigo-600">Terms</span>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
