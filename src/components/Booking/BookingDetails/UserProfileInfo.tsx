"use client";
import { UserResponse} from "@/types/userData";

interface Props {
  userData: UserResponse
}

const UserProfileInfo: React.FC<Props>= ({userData}) => {

    return (
    <div className=" ">

      {/* Profile Card */}
      <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-6">
        <h2 className="text-sm font-black border-b text-gray-400 uppercase tracking-widest mb-5"> Farmer Informations </h2>
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-aswenna-green to-emerald-600 text-white flex items-center justify-center text-3xl font-bold shadow-lg">
            {userData?.UserProfile.first_name?.[0]}
            {userData?.UserProfile.last_name?.[0]}
          </div>

          {/* Name & Role */}
          <div className="text-center sm:text-left flex-1">
            <h1 className="text-2xl font-bold text-gray-900">
              {userData?.UserProfile.first_name} {userData?.UserProfile.last_name}
            </h1>

            <span className="inline-block mt-2 px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
              {userData?.role}
            </span>

            {userData?.UserProfile.business_name && (
              <p className="text-sm text-gray-500 mt-2">
                {userData?.UserProfile.business_name}
              </p>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="my-6 border-t border-gray-100"></div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

          {/* Email */}
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">Email</p>
            <p className="text-gray-800 font-medium">{userData?.email}</p>
          </div>

          {/* Phone */}
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">Phone</p>
            <p className="text-gray-800 font-medium">{userData?.phone_number}</p>
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <p className="text-xs uppercase text-gray-400 font-semibold">Address</p>
            <p className="text-gray-800 font-medium">
              {userData?.UserProfile.address_line1},{userData?.UserProfile.address_line2},{userData?.UserProfile.city}
            </p>
          </div>

          {/* City */}
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">City</p>
            <p className="text-gray-800 font-medium">
              {userData?.UserProfile.city}
            </p>
          </div>

          {/* Language */}
          <div>
            <p className="text-xs uppercase text-gray-400 font-semibold">Language</p>
            <p className="text-gray-800 font-medium">
              {userData?.language_preference?.toUpperCase()}
            </p>
          </div>
        </div>

      </div>
    </div>
);
}

export default UserProfileInfo;