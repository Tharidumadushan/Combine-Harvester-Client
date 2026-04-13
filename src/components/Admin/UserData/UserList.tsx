'use client';

import React, { useEffect, useState, useMemo } from 'react';
import api from '@/services/api';
import { UserManagementResponse, UserResponse } from '@/types/userData';
import {
    Search,
    AlertCircle,
    Loader2,
    ArrowUpDown,
    User,
    Mail,
    Phone,
    Pencil,
    Trash2
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

type SortKey = 'email' | 'role';

const getRoleColor = (role: string) => {
    switch (role) {
        case 'SYSTEM_ADMIN':
            return 'bg-purple-100 text-purple-700';
        case 'FARMER':
            return 'bg-green-100 text-green-700';
        case 'HARVESTER_OWNER':
            return 'bg-blue-100 text-blue-700';
        default:
            return 'bg-gray-100 text-gray-700';
    }
};

const AdminUserList: React.FC = () => {

    const router = useRouter();
    const [users, setUsers] = useState<UserManagementResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('email');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get<UserManagementResponse[]>('/users/all');
            setUsers(res.data);
        } catch {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (fieldId: string) => {
        if (!confirm('Are you sure you want to delete this field record?')) return;

        try {
            await api.delete(`/users/${fieldId}`);
            setUsers(users.filter(f => f.user_id !== fieldId));
            toast.success("Field deleted");
        } catch {
            toast.error('Error deleting field');
        }
    };

    const processedUsers = useMemo(() => {
        let result = [...users];

        if (searchTerm) {
            const search = searchTerm.toLowerCase();
            result = result.filter(u =>
                u.email.toLowerCase().includes(search) ||
                u.role.toLowerCase().includes(search) ||
                `${u.UserProfile.first_name} ${u.UserProfile.last_name}`.toLowerCase().includes(search)
            );
        }

        result.sort((a, b) => {
            if (a[sortKey] < b[sortKey]) return -1;
            if (a[sortKey] > b[sortKey]) return 1;
            return 0;
        });

        return result;
    }, [users, searchTerm, sortKey]);

    // 🔷 Stats
    const totalAdmins = users.filter(u => u.role === 'SYSTEM_ADMIN').length;
    const totalFarmers = users.filter(u => u.role === 'FARMER').length;
    const totalOwners = users.filter(u => u.role === 'HARVESTER_OWNER').length;

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-aswenna-navy" />
                <p className="mt-4 text-xs text-gray-400">Loading users...</p>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">

            {/* 🔷 Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Total Users</p>
                    <p className="text-2xl font-bold">{users.length}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Admins</p>
                    <p className="text-2xl font-bold text-purple-600">{totalAdmins}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Farmers</p>
                    <p className="text-2xl font-bold text-green-600">{totalFarmers}</p>
                </div>

                <div className="bg-white rounded-2xl p-4 shadow-sm border">
                    <p className="text-xs text-gray-400">Owners</p>
                    <p className="text-2xl font-bold text-blue-600">{totalOwners}</p>
                </div>
            </div>

            {/* 🔷 Header */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border">

                <div>
                    <h1 className="text-2xl font-bold">User Management</h1>
                    <p className="text-xs text-gray-400">Manage system users</p>
                </div>

                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border rounded-xl"
                    />
                </div>
            </div>

            {/* 🔷 Error */}
            {error && (
                <div className="bg-red-50 border p-4 rounded-xl flex gap-2">
                    <AlertCircle /> {error}
                </div>
            )}

            {/* 🔷 Table */}
            <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
                <div className="overflow-x-auto">

                    <table className="w-full text-sm">

                        <thead className="bg-gray-50 text-gray-400 text-xs uppercase">
                            <tr>
                                <th className="p-4 text-left">User</th>
                                <th className="p-4 text-left">Contact</th>
                                <th className="p-4 text-left cursor-pointer" onClick={() => setSortKey('role')}>
                                    Role <ArrowUpDown size={12} />
                                </th>
                                <th className="p-4 text-left">Location</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {processedUsers.map((user, index) => (
                                <tr key={index} className="hover:bg-gray-50">

                                    {/* User Info */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                                <User size={18} />
                                            </div>

                                            <div>
                                                <p className="font-semibold">
                                                    {user.UserProfile.first_name} {user.UserProfile.last_name}
                                                </p>
                                                <p className="text-xs text-gray-400">
                                                    {user.UserProfile.business_name || "Individual"}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Contact */}
                                    <td className="p-4">
                                        <div className="flex flex-col gap-1 text-xs">
                                            <span className="flex items-center gap-2">
                                                <Mail size={12} /> {user.email}
                                            </span>
                                            <span className="flex items-center gap-2">
                                                <Phone size={12} /> {user.phone_number}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Role */}
                                    <td className="p-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(user.role)}`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>

                                    {/* Location */}
                                    <td className="p-4 text-xs text-gray-500">
                                        {user.UserProfile.city || "N/A"}
                                    </td>

                                    <td className="p-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => router.push(`/admin/fields/edit/`)}
                                                className="p-2 bg-blue-100 rounded"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDelete(user.user_id)}
                                                className="p-2 bg-red-100 rounded"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            </div>

        </div>
    );
};

export default AdminUserList;