'use client';

import React, { useState } from "react";
import { Loader2, User, Tractor, MapPin, Phone, Mail, Lock } from "lucide-react";
import { RegisterFormData, UserRole } from "@/types/userData";

// Update the interface to include full registration data
interface RegisterFormProps {
  loading: boolean;
  registerFormData: RegisterFormData;
  handleSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  setRole: (role: UserRole | null) => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ loading, registerFormData, handleSubmit, handleChange, setRole }) => {

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numericValue = e.target.value.replace(/\D/g, '').slice(0, 10);
    handleChange({
      target: {
        name: 'phone_number',
        value: numericValue
      }
    } as React.ChangeEvent<HTMLInputElement>);
  };

  //#region Password Checking
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordChecks, setPasswordChecks] = useState({
    minLength: false,
    upperCase: false,
    lowerCase: false,
    number: false,
    specialChar: false
  });

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const password = e.target.value;
    // PASSWORD RULE CHECKS
    const checks = {
      minLength: password.length >= 8,
      upperCase: /[A-Z]/.test(password),
      lowerCase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    setPasswordChecks(checks);
    // CALCULATE PASSWORD STRENGTH

    let strength = 0;
    Object.values(checks).forEach(value => {
      if (value) strength += 1;
    });
    setPasswordStrength(strength);

    handleChange({
      target: {
        name: 'password',
        value: password
      }
    } as React.ChangeEvent<HTMLInputElement>);
  };

  const getPasswordStrengthColor = () => {

    switch (passwordStrength) {

      case 1:
      case 2:
        return 'bg-red-500';

      case 3:
      case 4:
        return 'bg-yellow-500';

      case 5:
        return 'bg-green-500';

      default:
        return 'bg-gray-300';
    }
  };

  const getPasswordStrengthText = () => {

    switch (passwordStrength) {

      case 1:
      case 2:
        return 'Weak Password';

      case 3:
      case 4:
        return 'Medium Password';

      case 5:
        return 'Strong Password';

      default:
        return 'Enter Password';
    }
  };

  //#endregion

  // If no role is selected yet, show the Role Selection Screen
  if (!registerFormData.role) {
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h2 className="text-center text-lg font-semibold text-gray-700">Choose your account type</h2>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setRole("FARMER")}
            className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-2xl hover:border-aswenna-green hover:bg-aswenna-green/5 transition-all group"
          >
            <div className="p-3 bg-green-100 rounded-full text-green-600 group-hover:scale-110 transition-transform">
              <User size={32} />
            </div>
            <span className="mt-3 font-bold text-gray-900">Farmer</span>
            <span className="text-xs text-gray-500 text-center mt-1">Book harvesters for your fields</span>
          </button>

          <button
            onClick={() => setRole("HARVESTER_OWNER")}
            className="flex flex-col items-center justify-center p-6 border-2 border-gray-100 rounded-2xl hover:border-aswenna-green hover:bg-aswenna-green/5 transition-all group"
          >
            <div className="p-3 bg-blue-100 rounded-full text-blue-600 group-hover:scale-110 transition-transform">
              <Tractor size={32} />
            </div>
            <span className="mt-3 font-bold text-gray-900">Owner</span>
            <span className="text-xs text-gray-500 text-center mt-1">List machines and manage requests</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold text-aswenna-green bg-aswenna-green/10 px-3 py-1 rounded-full uppercase">
          {registerFormData.role.replace('_', ' ')} Registration
        </span>
        <button
          type="button"
          onClick={() => setRole(null)}
          className="text-xs text-gray-400 hover:underline"
        >
          Change Role
        </button>
      </div>

      {/* Name Section */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-bold text-aswenna-navy border-b border-gray-100 pb-2 flex items-center gap-2">First Name</label>
          <input
            name="first_name"
            type="text"
            required
            value={registerFormData.first_name}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
            placeholder="Sunil"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-aswenna-navy border-b border-gray-100 pb-2 flex items-center gap-2">Last Name</label>
          <input
            name="last_name"
            required
            value={registerFormData.last_name}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
            placeholder="Perera"
          />
        </div>
      </div>

      {/* Conditional Field: Business Name for Owners */}
      {registerFormData.role === "HARVESTER_OWNER" && (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Business Name</label>
          <input
            name="business_name"
            required
            value={registerFormData.business_name}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
            placeholder="Sunil's Agro Services"
          />
        </div>
      )}

      {/* Contact Section */}
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="text-sm font-bold text-aswenna-navy border-b border-gray-100 pb-2 flex items-center gap-2">
            <Phone size={16} /> Phone Number
          </label>
          <input
            name="phone_number"
            type="tel"
            required
            value={registerFormData.phone_number}
            onChange={handlePhoneChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
            placeholder="0712345678"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-aswenna-navy border-b border-gray-100 pb-2 flex items-center gap-2">
            <Mail size={16} /> Email
          </label>
          <input
            name="email"
            type="email"
            required
            value={registerFormData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
            placeholder="example@aswenna.lk"
          />
        </div>
      </div>

      {/* Address Section */}
      <div>
        {/* Structured Address Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-aswenna-navy border-b border-gray-100 pb-2 flex items-center gap-2">
            <MapPin size={16} /> Home Address
          </h3>

          {/* Address Line 1 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 1</label>
            <input
              name="address_line1"
              required
              value={registerFormData.address_line1}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
              placeholder="House No, Street Name"
            />
          </div>

          {/* Address Line 2 */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Address Line 2 (Optional)</label>
            <input
              name="address_line2"
              value={registerFormData.address_line2}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
              placeholder="Apartment, suite, etc."
            />
          </div>

          {/* City and State/Province */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">City</label>
              <input
                name="city"
                required
                value={registerFormData.city}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
                placeholder="Anuradhapura"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">State / Province</label>
              <input
                name="state_province"
                required
                value={registerFormData.state_province}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
                placeholder="North Central"
              />
            </div>
          </div>

          {/* Postal Code and Country */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Postal Code</label>
              <input
                name="postal_code"
                required
                value={registerFormData.postal_code}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
                placeholder="50000"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Country</label>
              <input
                name="country"
                required
                value={registerFormData.country}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-200 bg-gray-50 rounded-lg cursor-not-allowed outline-none"
                readOnly
                placeholder="Sri Lanka"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Password Section */}
      <div>

        <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-2">
          <Lock size={14} />
          Password
        </label>

        <input
          name="password"
          type="password"
          required
          value={registerFormData.password}
          onChange={handlePasswordChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
        />

        {/*PASSWORD STRENGTH BAR*/}
        <div className="mt-2">
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${getPasswordStrengthColor()}`}
              style={{width: `${(passwordStrength / 5) * 100}%`}}
            />
          </div>
          <p className="text-xs mt-1 text-gray-600">
            {getPasswordStrengthText()}
          </p>
        </div>

        {/* PASSWORD REQUIREMENTS*/}
        <div className="mt-3 text-xs space-y-1">

          <p className={passwordChecks.minLength ? 'text-green-600' : 'text-red-500'}>
            • Minimum 8 characters
          </p>

          <p className={passwordChecks.upperCase ? 'text-green-600' : 'text-red-500'}>
            • At least one uppercase letter
          </p>

          <p className={passwordChecks.lowerCase ? 'text-green-600' : 'text-red-500'}>
            • At least one lowercase letter
          </p>

          <p className={passwordChecks.number ? 'text-green-600' : 'text-red-500'}>
            • At least one number
          </p>

          <p className={passwordChecks.specialChar ? 'text-green-600' : 'text-red-500'}>
            • At least one special character
          </p>

        </div>

      </div>
      {/* <div>
        <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center gap-2">
          <Lock size={14} /> Password
        </label>
        <input
          name="password"
          type="password"
          required
          value={registerFormData.password}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-aswenna-green outline-none"
        />
      </div> */}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-aswenna-green hover:bg-green-700 text-white font-bold py-3 rounded-xl transition-all shadow-md flex items-center justify-center mt-6"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin mr-2" size={20} />
            Creating Aswenna Account...
          </>
        ) : (
          'Complete Registration'
        )}
      </button>
    </form>
  );
};

export default RegisterForm;