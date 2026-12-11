import { useEffect, useState } from "react";
import {
    UserRound,
    Save,
    Mail,
    Phone,
    Building2,
    Briefcase,
    Upload,
    AlertCircle,
    CheckCircle2
} from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

export default function Profile() {
    const { user, refreshUser } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        organization: "",
        designation: ""
    });
    const [profileImage, setProfileImage] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        async function fetchProfile() {
            try {
                const response = await api.get("/profile");
                const profile =
                    response.data.profile ||
                    response.data.data ||
                    response.data;

                setFormData({
                    name:
                        profile.user_id?.name ||
                        profile.name ||
                        user?.name ||
                        "",
                    phone: profile.phone || "",
                    organization: profile.organization || "",
                    designation: profile.designation || ""
                });

                if (profile.profile_image) {
                    setProfileImage(profile.profile_image);
                }
            } catch (err) {
                setError(err.message || "Unable to load profile.");
            } finally {
                setLoading(false);
            }
        }

        fetchProfile();
    }, [user]);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        try {
            setSaving(true);
            await api.put("/profile", formData);
            await refreshUser();
            setSuccess("Profile updated successfully.");
        } catch (err) {
            setError(err.message || "Unable to update profile.");
        } finally {
            setSaving(false);
        }
    }

    async function handleImageUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        setError("");
        setSuccess("");

        const payload = new FormData();
        payload.append("profile_image", file);

        try {
            setUploading(true);
            const response = await api.post("/profile/image", payload, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            const updatedUrl = response.data.profile?.profile_image;
            if (updatedUrl) {
                setProfileImage(updatedUrl);
            }
            setSuccess("Profile image uploaded successfully.");
        } catch (err) {
            setError(err.message || "Unable to upload profile image.");
        } finally {
            setUploading(false);
        }
    }

    if (loading) {
        return <Loader message="Loading profile..." />;
    }

    return (
        <div className="space-y-6">
            <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#B7F34A]">
                    Account Settings
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F4F7F2] sm:text-3xl">
                    My Profile
                </h1>
                <p className="mt-1 text-sm text-[#9AA69C]">
                    Manage your personal and organizational workspace details.
                </p>
            </div>

            {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-2.5 rounded-xl border border-[#83C94A]/30 bg-[#83C94A]/10 px-4 py-3 text-sm text-[#B7F34A]">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                    <span>{success}</span>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-12">
                {/* Summary Card */}
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 lg:col-span-4">
                    <div className="flex flex-col items-center text-center">
                        {profileImage ? (
                            <img
                                src={profileImage}
                                alt={user?.name || "Profile"}
                                className="h-24 w-24 rounded-2xl border border-[#B7F34A]/30 object-cover"
                            />
                        ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-[#B7F34A]/30 bg-[#B7F34A]/10 text-[#B7F34A]">
                                <UserRound size={36} />
                            </div>
                        )}

                        <h2 className="mt-4 text-lg font-bold text-[#F4F7F2]">
                            {user?.name || "User"}
                        </h2>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#9AA69C]">
                            <Mail size={13} />
                            {user?.email}
                        </p>

                        <span className="mt-3 inline-flex rounded-full border border-[#B7F34A]/30 bg-[#B7F34A]/10 px-3 py-1 text-xs font-semibold capitalize text-[#B7F34A]">
                            {user?.role || "user"}
                        </span>

                        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1F2A23] bg-[#101512] px-4 py-2 text-xs font-semibold text-[#F4F7F2] transition hover:border-[#B7F34A]/40 hover:text-[#B7F34A]">
                            <Upload size={14} />
                            <span>{uploading ? "Uploading..." : "Change Photo"}</span>
                            <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                                disabled={uploading}
                            />
                        </label>
                    </div>

                    <div className="mt-6 space-y-3 border-t border-[#1F2A23] pt-5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[#9AA69C]">Organization</span>
                            <span className="truncate font-medium text-[#F4F7F2]">
                                {formData.organization || "Not set"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[#9AA69C]">Designation</span>
                            <span className="truncate font-medium text-[#F4F7F2]">
                                {formData.designation || "Not set"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[#9AA69C]">Phone</span>
                            <span className="truncate font-medium text-[#F4F7F2]">
                                {formData.phone || "Not set"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Edit Form Card */}
                <div className="rounded-2xl border border-[#1F2A23] bg-[#141B17] p-6 sm:p-7 lg:col-span-8">
                    <h3 className="text-base font-semibold text-[#F4F7F2]">
                        Profile Information
                    </h3>
                    <p className="mt-1 text-xs text-[#9AA69C]">
                        Keep your contact and organization details up to date.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label
                                    htmlFor="profile-name"
                                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                                >
                                    Full Name
                                </label>
                                <div className="relative flex items-center">
                                    <UserRound
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                                    />
                                    <input
                                        id="profile-name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-phone"
                                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                                >
                                    Phone
                                </label>
                                <div className="relative flex items-center">
                                    <Phone
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                                    />
                                    <input
                                        id="profile-phone"
                                        name="phone"
                                        placeholder="+1 555 0199"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-org"
                                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                                >
                                    Organization
                                </label>
                                <div className="relative flex items-center">
                                    <Building2
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                                    />
                                    <input
                                        id="profile-org"
                                        name="organization"
                                        placeholder="Company or team name"
                                        value={formData.organization}
                                        onChange={handleChange}
                                        className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="profile-designation"
                                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#9AA69C]"
                                >
                                    Designation
                                </label>
                                <div className="relative flex items-center">
                                    <Briefcase
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 text-[#9AA69C]"
                                    />
                                    <input
                                        id="profile-designation"
                                        name="designation"
                                        placeholder="Security Analyst, Engineer, etc."
                                        value={formData.designation}
                                        onChange={handleChange}
                                        className="h-11 w-full rounded-xl border border-[#243129] bg-[#101512] pl-10 pr-4 text-sm text-[#F4F7F2] placeholder-[#6E7A70] transition focus:border-[#B7F34A] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/20"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end border-t border-[#1F2A23] pt-5">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#B7F34A] px-6 text-sm font-semibold text-[#080B0A] shadow-[0_0_20px_rgba(183,243,74,0.14)] transition hover:bg-[#C6F865] disabled:opacity-60"
                            >
                                <Save size={16} />
                                <span>{saving ? "Saving..." : "Save Changes"}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
