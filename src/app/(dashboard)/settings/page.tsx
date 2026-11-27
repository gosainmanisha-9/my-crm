
"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Building2,
  Mail,
  Phone,
  MapPin,
  Coins,
  Globe,
  Database,
  RefreshCw,
  CheckCircle,
  Save,
  Shield,
  Clock,
  Server,
  AlertTriangle,
  Check,
  Camera,
  UserCircle,
  X,
} from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-[#dfe8e0] bg-[#f9fbf9] py-3 pl-10 pr-3 text-sm font-medium text-[#183b2f] outline-none transition placeholder:text-[#a0ada4] focus:border-[#315f4d] focus:bg-white focus:ring-2 focus:ring-[#315f4d]/10";

// Helper: Resizes and optimizes profile photos to high-clarity 400x400 avatars (<100KB)
function compressImage(file: File, maxDim = 400, quality = 0.85): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new window.Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let { width, height } = img;
        if (width > height) {
          if (width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedBase64 = canvas.toDataURL("image/jpeg", quality);
        resolve(compressedBase64);
      };
      img.onerror = () => resolve(event.target?.result as string);
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
  });
}

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    companyName: "",
    email: "",
    phone: "",
    address: "",
    currency: "₹",
    timezone: "Asia/Kolkata",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [reseeding, setReseeding] = useState(false);
  const [reseedSuccess, setReseedSuccess] = useState(false);

  // Personal profile image
  const [profileImage, setProfileImage] = useState("");
  const [previewImage, setPreviewImage] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoSuccess, setPhotoSuccess] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const fetchSettings = async () => {
    try {
      const [resSettings, resMe] = await Promise.all([
        fetch("/api/settings"),
        fetch("/api/auth/me"),
      ]);

      if (resSettings.ok) {
        const json = await resSettings.json();

        if (json.settings) {
          setSettings({
            companyName: json.settings.companyName || "",
            email: json.settings.email || "",
            phone: json.settings.phone || "",
            address: json.settings.address || "",
            currency: json.settings.currency || "₹",
            timezone: json.settings.timezone || "Asia/Kolkata",
          });
        }
      }

      if (resMe.ok) {
        const jsonMe = await resMe.json();
        if (jsonMe.user) {
          setCurrentUser(jsonMe.user);
          if (jsonMe.user.avatar) {
            setProfileImage(jsonMe.user.avatar);
            setPreviewImage(jsonMe.user.avatar);
          }
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Profile image selection with automatic base64 conversion & compression
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageError("");

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setImageError("Image file must be less than 10MB.");
      e.target.value = "";
      return;
    }

    try {
      const optimizedBase64 = await compressImage(file, 400, 0.88);
      setImageFile(file);
      setPreviewImage(optimizedBase64);
      setProfileImage(optimizedBase64);
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImageFile(file);
        setPreviewImage(base64);
        setProfileImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  // Save profile photo immediately
  const handleSavePhoto = async () => {
    if (!profileImage) return;
    setSavingPhoto(true);
    setPhotoSuccess(false);
    setImageError("");

    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatar: profileImage,
          userId: currentUser?.id,
        }),
      });

      const resData = await res.json().catch(() => null);

      if (res.ok) {
        setPhotoSuccess(true);
        if (resData?.user) {
          setCurrentUser(resData.user);
        }
        window.dispatchEvent(new Event("profile-updated"));
        setTimeout(() => setPhotoSuccess(false), 3500);
      } else {
        setImageError(resData?.error || "Failed to save profile picture to database.");
      }
    } catch (e) {
      console.error(e);
      setImageError("An unexpected error occurred while saving profile photo.");
    } finally {
      setSavingPhoto(false);
    }
  };

  // Remove profile image
  const handleRemoveImage = async () => {
    setImageFile(null);
    setPreviewImage("");
    setProfileImage("");
    setImageError("");

    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatar: null }),
      });

      if (res.ok) {
        window.dispatchEvent(new Event("profile-updated"));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const promises: Promise<any>[] = [
        fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(settings),
        }),
      ];

      // Also persist profile photo if changed
      if (profileImage !== undefined) {
        promises.push(
          fetch("/api/auth/me", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ avatar: profileImage || null }),
          })
        );
      }

      const [resSettings] = await Promise.all(promises);

      if (resSettings.ok) {
        setSaveSuccess(true);
        window.dispatchEvent(new Event("profile-updated"));
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleReseed = async () => {
    if (
      !confirm(
        "Are you sure you want to reset all CRM data to default demo data? All current changes will be overwritten."
      )
    ) {
      return;
    }

    setReseeding(true);
    setReseedSuccess(false);

    try {
      const res = await fetch("/api/settings", { method: "POST" });

      if (res.ok) {
        setReseedSuccess(true);
        setTimeout(() => setReseedSuccess(false), 4000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setReseeding(false);
    }
  };

  return (
    <div className="min-h-screen max-w-5xl space-y-7 bg-[#f7f9f6] pb-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#84958a]">
            <Settings size={14} />
            Administration
            <span>/</span>
            <span className="text-[#315f4d]">Settings</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#183b2f] sm:text-3xl">
            Organization Settings
          </h1>

          <p className="mt-1 text-sm text-[#89998e]">
            Manage your company profile, system preferences and database.
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#dfe8e0] bg-white text-[#315f4d] shadow-sm">
          <Settings size={23} />
        </div>
      </div>

      {/* Personal Profile Photo */}
      <section className="overflow-hidden rounded-2xl border border-[#e2eae2] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#edf1ed] px-5 py-5 sm:px-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
            <UserCircle size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#183b2f]">
              Personal Profile Photo
            </h2>
            <p className="mt-0.5 text-xs text-[#89998e]">
              Manage your account profile picture.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6 p-5 sm:flex-row sm:items-center sm:p-7">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#edf4ef] bg-[#f7f9f6]">
            {previewImage || profileImage ? (
              <img
                src={previewImage || profileImage}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <UserCircle size={65} className="text-[#9aafa0]" />
            )}
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-bold text-[#183b2f]">
              Upload your profile picture
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#89998e]">
              Choose a professional photo for your CRM account.
              JPG, PNG or WEBP. Maximum file size 5MB.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#315f4d] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#264d3d]">
                <Camera size={15} />
                {previewImage || profileImage ? "Change Photo" : "Upload Photo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {profileImage && (
                <button
                  type="button"
                  onClick={handleSavePhoto}
                  disabled={savingPhoto}
                  className="flex items-center gap-2 rounded-xl bg-[#2563eb] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50"
                >
                  <Save size={15} />
                  {savingPhoto ? "Saving..." : "Save Photo to Profile"}
                </button>
              )}

              {(previewImage || profileImage) && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="flex items-center gap-2 rounded-xl border border-[#e2eae2] bg-white px-4 py-2.5 text-xs font-semibold text-[#a45b5b] transition hover:bg-[#fff5f5]"
                >
                  <X size={15} />
                  Remove Photo
                </button>
              )}
            </div>

            {photoSuccess && (
              <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#43815a]">
                <CheckCircle size={15} />
                Profile picture saved successfully to database!
              </p>
            )}

            {imageFile && (
              <p className="mt-3 text-xs font-medium text-[#648b73]">
                Selected file: {imageFile.name} (ready to save)
              </p>
            )}

            {imageError && (
              <p className="mt-3 text-xs font-medium text-red-600">
                {imageError}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Success Notifications */}
      {saveSuccess && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#cfe4d3] bg-[#edf7ef] p-4 text-sm font-semibold text-[#315f4d]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#43815a]">
            <CheckCircle size={18} />
          </div>
          <div>
            Settings saved successfully!
            <p className="mt-0.5 text-xs font-normal text-[#648b73]">
              Your organization preferences have been updated.
            </p>
          </div>
        </div>
      )}

      {reseedSuccess && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#cfe4d3] bg-[#edf7ef] p-4 text-sm font-semibold text-[#315f4d]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#43815a]">
            <CheckCircle size={18} />
          </div>
          <div>
            CRM database successfully repopulated!
            <p className="mt-0.5 text-xs font-normal text-[#648b73]">
              Your demo dataset has been restored.
            </p>
          </div>
        </div>
      )}

      {/* Organization Profile */}
      <section className="overflow-hidden rounded-2xl border border-[#e2eae2] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#edf1ed] px-5 py-5 sm:px-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
            <Building2 size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#183b2f]">
              Organization Profile
            </h2>
            <p className="mt-0.5 text-xs text-[#89998e]">
              Manage your official company information.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#dfe8e0] border-t-[#315f4d]" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="p-5 sm:p-7">
            <div className="mb-6">
              <div className="mb-4 flex items-center gap-2">
                <div className="h-5 w-1 rounded-full bg-[#315f4d]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64816e]">
                  Company Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    Company Name
                  </label>
                  <div className="relative">
                    <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca294]" />
                    <input
                      value={settings.companyName}
                      onChange={(e) =>
                        setSettings({ ...settings, companyName: e.target.value })
                      }
                      placeholder="MyCRM Enterprise Ltd"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    Administrative Email
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca294]" />
                    <input
                      type="email"
                      value={settings.email}
                      onChange={(e) =>
                        setSettings({ ...settings, email: e.target.value })
                      }
                      placeholder="admin@mycrm.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    Official Contact Number
                  </label>
                  <div className="relative">
                    <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca294]" />
                    <input
                      value={settings.phone}
                      onChange={(e) =>
                        setSettings({ ...settings, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    Primary Currency Symbol
                  </label>
                  <div className="relative">
                    <Coins size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca294]" />
                    <input
                      value={settings.currency}
                      onChange={(e) =>
                        setSettings({ ...settings, currency: e.target.value })
                      }
                      placeholder="₹ (INR)"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    Registered Office Address
                  </label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3.5 top-3.5 text-[#8ca294]" />
                    <input
                      value={settings.address}
                      onChange={(e) =>
                        setSettings({ ...settings, address: e.target.value })
                      }
                      placeholder="Enter registered office address"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="my-6 border-t border-[#edf1ed]" />

            {/* Regional Preferences */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <div className="h-5 w-1 rounded-full bg-[#315f4d]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64816e]">
                  Regional Preferences
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#315344]">
                    System Timezone
                  </label>
                  <div className="relative">
                    <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca294]" />
                    <select
                      value={settings.timezone}
                      onChange={(e) =>
                        setSettings({ ...settings, timezone: e.target.value })
                      }
                      className={`${inputClass} appearance-none`}
                    >
                      <option value="Asia/Kolkata">Asia/Kolkata (IST - UTC+5:30)</option>
                      <option value="Asia/Dubai">Asia/Dubai (GST - UTC+4:00)</option>
                      <option value="Asia/Singapore">Asia/Singapore (SGT - UTC+8:00)</option>
                      <option value="America/New_York">America/New_York (EST - UTC-5:00)</option>
                      <option value="Europe/London">Europe/London (GMT - UTC+0:00)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#e2eae2] bg-[#f8faf8] p-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
                    <Clock size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#315344]">
                      Time & Localization
                    </p>
                    <p className="mt-1 text-[11px] text-[#89998e]">
                      Configure your preferred regional settings.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#edf1ed] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#89998e]">
                Your changes will be applied to the organization profile.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#315f4d] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#264d3d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {saving ? "Saving Changes..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Database Management */}
      <section className="overflow-hidden rounded-2xl border border-[#e2eae2] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#edf1ed] px-5 py-5 sm:px-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf4ef] text-[#315f4d]">
            <Database size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#183b2f]">
              Database & Demo Management
            </h2>
            <p className="mt-0.5 text-xs text-[#89998e]">
              Manage your CRM demo environment and database tools.
            </p>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          {/* Database Information */}
          <div className="rounded-xl border border-[#dfe8e0] bg-[#f8faf8] p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#315f4d] shadow-sm">
                  <Server size={19} />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#183b2f]">
                    Database Connection
                  </p>
                  <p className="mt-1 text-xs text-[#89998e]">
                    MySQL instance
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-[#d2e5d5] bg-white px-3 py-2 text-xs font-semibold text-[#43815a]">
                <span className="h-2 w-2 rounded-full bg-[#4d9a69]" />
                Configured
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-[#e5ece5] bg-white px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#89998e]">
                Database Identifier
              </p>
              <code className="mt-1 block text-sm font-semibold text-[#315f4d]">
                localhost:3306/mycrm
              </code>
            </div>
          </div>

          {/* Demo Data Reset */}
          <div className="rounded-xl border border-[#e7e4d8] bg-[#fcfbf7] p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f4f0e3] text-[#9b8246]">
                  <RefreshCw size={19} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#51472e]">
                    Reset to Demo Dataset
                  </h3>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-[#8b8067]">
                    Repopulates the database with fresh enterprise accounts,
                    leads, deals, tasks, and Indian business context.
                  </p>
                </div>
              </div>

              <button
                onClick={handleReseed}
                disabled={reseeding}
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#d8cba9] bg-white px-4 py-2.5 text-xs font-bold text-[#79643b] shadow-sm transition hover:bg-[#f8f4e9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw size={15} className={reseeding ? "animate-spin" : ""} />
                {reseeding ? "Reseeding Database..." : "Reset Demo Data"}
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#eadfc5] bg-white/70 p-3 text-[11px] leading-relaxed text-[#8b754a]">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" />
              <span>
                Warning: Resetting demo data will overwrite current CRM
                records. Make sure you have backed up any important data
                before proceeding.
              </span>
            </div>
          </div>

          {/* System Information */}
          <div className="flex flex-col gap-3 border-t border-[#edf1ed] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-medium text-[#89998e]">
              <Shield size={15} className="text-[#648b73]" />
              <span>
                Prisma 6 Client & schema synchronized. Foreign keys & cascades active.
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#648b73]">
              <Check size={14} />
              System Configured
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
