import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import {
  IconPencil,
  IconCheck,
  IconX,
  IconUpload,
  IconFile,
  IconEye,
  IconLoader2,
  IconPlus,
} from "@tabler/icons-react";
import {
  getProfile,
  updateProfile,
  uploadResume,
} from "../../services/user.service";
import { updateUser } from "../../features/auth/authSlice";
import Sidebar from "../../components/layout/Sidebar";
import toast from "react-hot-toast";

// ── Reusable input style ──
const inputStyle = {
  width: "100%",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  padding: "9px 12px",
  fontSize: "13px",
  color: "#111827",
  outline: "none",
  boxSizing: "border-box",
  background: "white",
  fontFamily: "inherit",
};

// ── Section card wrapper ──
const SectionCard = ({ title, children, onEdit, isEditing }) => (
  <div
    style={{
      background: "white",
      border: "1px solid #e5e7eb",
      borderRadius: "12px",
      padding: "18px",
      marginBottom: "14px",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "14px",
      }}
    >
      <h3
        style={{
          fontSize: "14px",
          fontWeight: 600,
          color: "#111827",
          margin: 0,
        }}
      >
        {title}
      </h3>
      {onEdit && (
        <button
          onClick={onEdit}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            fontSize: "12px",
            color: isEditing ? "#ef4444" : "#6b7280",
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
        >
          {isEditing ? (
            <>
              <IconX size={13} /> Cancel
            </>
          ) : (
            <>
              <IconPencil size={13} /> Edit
            </>
          )}
        </button>
      )}
    </div>
    {children}
  </div>
);

const Profile = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // ── Edit section states ──
  const [editingInfo, setEditingInfo] = useState(false);
  const [editingSkills, setEditingSkills] = useState(false);
  const [editingPrefs, setEditingPrefs] = useState(false);

  // ── Personal info form state ──
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");

  // ── Skills state ──
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");

  // ── Preferences state ──
  const [jobTypes, setJobTypes] = useState([]);
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");

  // ── Fetch profile ──
  const { data: profileData, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  });

  const user = profileData?.data?.user;

  // Populate form when data loads
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.profile?.bio || "");
      setLocation(user.profile?.location || "");
      setSkills(user.profile?.skills || []);
      setJobTypes(user.profile?.jobPreferences?.jobType || []);
      setSalaryMin(user.profile?.jobPreferences?.expectedSalary?.min || "");
      setSalaryMax(user.profile?.jobPreferences?.expectedSalary?.max || "");
    }
  }, [user]);

  // ── Update profile mutation ──
  const { mutate: saveProfile, isPending: isSaving } = useMutation({
    mutationFn: updateProfile,
    onSuccess: (response) => {
      const updatedUser = response.data.user;
      // Update Redux so Navbar shows updated name
      dispatch(updateUser(updatedUser));
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated successfully");
      setEditingInfo(false);
      setEditingSkills(false);
      setEditingPrefs(false);
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to update profile");
    },
  });

  // ── Upload resume mutation ──
  const { mutate: handleResumeUpload, isPending: isUploading } = useMutation({
    mutationFn: uploadResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Resume uploaded successfully");
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || "Failed to upload resume");
    },
  });

  const handleResumeChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("resume", file);
    handleResumeUpload(formData);
  };

  // ── Save personal info ──
  const handleSaveInfo = () => {
    saveProfile({
      name,
      profile: { bio, location },
    });
  };

  // ── Add skill ──
  const handleAddSkill = (e) => {
    if (e.key === "Enter" && newSkill.trim()) {
      e.preventDefault();
      const skill = newSkill.trim();
      if (!skills.includes(skill)) {
        setSkills([...skills, skill]);
      }
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  // ── Save skills ──
  const handleSaveSkills = () => {
    saveProfile({ profile: { skills } });
  };

  // ── Toggle job type ──
  const toggleJobType = (type) => {
    setJobTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  // ── Save preferences ──
  const handleSavePrefs = () => {
    saveProfile({
      profile: {
        jobPreferences: {
          jobType: jobTypes,
          expectedSalary: {
            min: Number(salaryMin) || 0,
            max: Number(salaryMax) || 0,
          },
        },
      },
    });
  };

  // ── Profile completion ──
  const completionItems = [
    { label: "Name and email", done: !!user?.name },
    { label: "Location", done: !!user?.profile?.location },
    { label: "Bio", done: !!user?.profile?.bio },
    { label: "Skills added", done: user?.profile?.skills?.length > 0 },
    { label: "Resume uploaded", done: !!user?.profile?.resume?.url },
  ];
  const completedCount = completionItems.filter((i) => i.done).length;
  const completionPercent = Math.round(
    (completedCount / completionItems.length) * 100,
  );

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <IconLoader2
          size={28}
          style={{
            color: "#9ca3af",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        padding: "24px",
      }}
    >
      <div
        style={{
          maxWidth: "960px",
          margin: "0 auto",
          display: "flex",
          gap: "20px",
          alignItems: "flex-start",
        }}
      >
        <Sidebar />

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Header */}
          <div style={{ marginBottom: "20px" }}>
            <h1
              style={{
                fontSize: "20px",
                fontWeight: 700,
                color: "#111827",
                marginBottom: "4px",
              }}
            >
              My Profile
            </h1>
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              Keep your profile updated to get better job matches
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0 20px",
              alignItems: "start",
            }}
          >
            {/* ── LEFT COLUMN ── */}
            <div>
              {/* Personal info */}
              <SectionCard
                title="Personal info"
                onEdit={() => setEditingInfo(!editingInfo)}
                isEditing={editingInfo}
              >
                {editingInfo ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "4px",
                        }}
                      >
                        Full name
                      </label>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={inputStyle}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#6b7280")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "4px",
                        }}
                      >
                        Location
                      </label>
                      <input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Bangalore, India"
                        style={inputStyle}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#6b7280")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "4px",
                        }}
                      >
                        Bio
                      </label>
                      <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="A short bio about yourself..."
                        rows={3}
                        style={{
                          ...inputStyle,
                          resize: "vertical",
                          lineHeight: "1.5",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#6b7280")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                      />
                    </div>
                    <button
                      onClick={handleSaveInfo}
                      disabled={isSaving}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        background: "#111827",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "9px",
                        fontSize: "13px",
                        fontWeight: 500,
                        cursor: isSaving ? "not-allowed" : "pointer",
                      }}
                    >
                      {isSaving ? (
                        <IconLoader2
                          size={14}
                          style={{
                            animation: "spin 1s linear infinite",
                          }}
                        />
                      ) : (
                        <IconCheck size={14} />
                      )}
                      Save changes
                    </button>
                  </div>
                ) : (
                  <div>
                    {/* Avatar + name */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "14px",
                      }}
                    >
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: "#111827",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "18px",
                          fontWeight: 500,
                          flexShrink: 0,
                        }}
                      >
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div>
                        <p
                          style={{
                            fontSize: "15px",
                            fontWeight: 600,
                            color: "#111827",
                          }}
                        >
                          {user?.name}
                        </p>
                        <p
                          style={{
                            fontSize: "13px",
                            color: "#9ca3af",
                          }}
                        >
                          {user?.email}
                        </p>
                      </div>
                    </div>

                    {user?.profile?.location && (
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#6b7280",
                          marginBottom: "6px",
                        }}
                      >
                        📍 {user.profile.location}
                      </p>
                    )}

                    {user?.profile?.bio ? (
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#374151",
                          lineHeight: 1.6,
                        }}
                      >
                        {user.profile.bio}
                      </p>
                    ) : (
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#d1d5db",
                          fontStyle: "italic",
                        }}
                      >
                        No bio added yet
                      </p>
                    )}
                  </div>
                )}
              </SectionCard>

              {/* Skills */}
              <SectionCard
                title="Skills"
                onEdit={() => setEditingSkills(!editingSkills)}
                isEditing={editingSkills}
              >
                {editingSkills ? (
                  <div>
                    {/* Existing skills */}
                    <div
                      style={{
                        display: "flex",
                        gap: "6px",
                        flexWrap: "wrap",
                        marginBottom: "10px",
                      }}
                    >
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                            fontSize: "12px",
                            padding: "4px 10px",
                            borderRadius: "99px",
                            background: "#f3f4f6",
                            border: "1px solid #e5e7eb",
                            color: "#374151",
                          }}
                        >
                          {skill}
                          <IconX
                            size={12}
                            style={{ cursor: "pointer" }}
                            onClick={() => handleRemoveSkill(skill)}
                          />
                        </span>
                      ))}
                    </div>

                    {/* Add skill input */}
                    <div style={{ position: "relative" }}>
                      <IconPlus
                        size={14}
                        style={{
                          position: "absolute",
                          left: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: "#9ca3af",
                        }}
                      />
                      <input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={handleAddSkill}
                        placeholder="Type a skill and press Enter"
                        style={{
                          ...inputStyle,
                          paddingLeft: "30px",
                          marginBottom: "10px",
                        }}
                        onFocus={(e) =>
                          (e.target.style.borderColor = "#6b7280")
                        }
                        onBlur={(e) => (e.target.style.borderColor = "#d1d5db")}
                      />
                    </div>
                    <p
                      style={{
                        fontSize: "11px",
                        color: "#9ca3af",
                        marginBottom: "10px",
                      }}
                    >
                      Press Enter to add each skill
                    </p>

                    <button
                      onClick={handleSaveSkills}
                      disabled={isSaving}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        background: "#111827",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "9px",
                        fontSize: "13px",
                        fontWeight: 500,
                        cursor: isSaving ? "not-allowed" : "pointer",
                        width: "100%",
                      }}
                    >
                      <IconCheck size={14} />
                      Save skills
                    </button>
                  </div>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      gap: "6px",
                      flexWrap: "wrap",
                    }}
                  >
                    {skills.length > 0 ? (
                      skills.map((skill) => (
                        <span
                          key={skill}
                          style={{
                            fontSize: "12px",
                            padding: "4px 10px",
                            borderRadius: "99px",
                            border: "1px solid #e5e7eb",
                            color: "#374151",
                            background: "#f9fafb",
                          }}
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p
                        style={{
                          fontSize: "13px",
                          color: "#d1d5db",
                          fontStyle: "italic",
                        }}
                      >
                        No skills added yet
                      </p>
                    )}
                  </div>
                )}
              </SectionCard>

              {/* Job preferences */}
              <SectionCard
                title="Job preferences"
                onEdit={() => setEditingPrefs(!editingPrefs)}
                isEditing={editingPrefs}
              >
                {editingPrefs ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    {/* Job type */}
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "8px",
                        }}
                      >
                        Job type
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        {["remote", "hybrid", "onsite"].map((type) => (
                          <button
                            key={type}
                            onClick={() => toggleJobType(type)}
                            style={{
                              fontSize: "12px",
                              padding: "6px 14px",
                              borderRadius: "99px",
                              border: `1px solid ${
                                jobTypes.includes(type) ? "#111827" : "#e5e7eb"
                              }`,
                              background: jobTypes.includes(type)
                                ? "#111827"
                                : "white",
                              color: jobTypes.includes(type)
                                ? "white"
                                : "#374151",
                              cursor: "pointer",
                              textTransform: "capitalize",
                              transition: "all 0.15s",
                            }}
                          >
                            {type}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Salary range */}
                    <div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          color: "#6b7280",
                          marginBottom: "8px",
                        }}
                      >
                        Expected salary (₹ per year)
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          alignItems: "center",
                        }}
                      >
                        <input
                          type="number"
                          value={salaryMin}
                          onChange={(e) => setSalaryMin(e.target.value)}
                          placeholder="Min"
                          style={{ ...inputStyle, flex: 1 }}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6b7280")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#d1d5db")
                          }
                        />
                        <span
                          style={{
                            fontSize: "12px",
                            color: "#9ca3af",
                          }}
                        >
                          —
                        </span>
                        <input
                          type="number"
                          value={salaryMax}
                          onChange={(e) => setSalaryMax(e.target.value)}
                          placeholder="Max"
                          style={{ ...inputStyle, flex: 1 }}
                          onFocus={(e) =>
                            (e.target.style.borderColor = "#6b7280")
                          }
                          onBlur={(e) =>
                            (e.target.style.borderColor = "#d1d5db")
                          }
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleSavePrefs}
                      disabled={isSaving}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        background: "#111827",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        padding: "9px",
                        fontSize: "13px",
                        fontWeight: 500,
                        cursor: isSaving ? "not-allowed" : "pointer",
                      }}
                    >
                      <IconCheck size={14} />
                      Save preferences
                    </button>
                  </div>
                ) : (
                  <div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#374151",
                        marginBottom: "6px",
                      }}
                    >
                      <span style={{ color: "#9ca3af" }}>Type: </span>
                      {jobTypes.length > 0 ? (
                        jobTypes
                          .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
                          .join(", ")
                      ) : (
                        <span
                          style={{
                            color: "#d1d5db",
                            fontStyle: "italic",
                          }}
                        >
                          Not set
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: "13px",
                        color: "#374151",
                      }}
                    >
                      <span style={{ color: "#9ca3af" }}>Salary: </span>
                      {salaryMin || salaryMax ? (
                        `₹${Number(salaryMin).toLocaleString(
                          "en-IN",
                        )} – ₹${Number(salaryMax).toLocaleString("en-IN")} PA`
                      ) : (
                        <span
                          style={{
                            color: "#d1d5db",
                            fontStyle: "italic",
                          }}
                        >
                          Not set
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </SectionCard>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div>
              {/* Resume */}
              <div
                style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "18px",
                  marginBottom: "14px",
                }}
              >
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: "14px",
                  }}
                >
                  Resume
                </h3>

                {/* Current resume */}
                {user?.profile?.resume?.url ? (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      background: "#f9fafb",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      padding: "12px 14px",
                      marginBottom: "10px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <IconFile size={18} style={{ color: "#9ca3af" }} />
                      <div>
                        <p
                          style={{
                            fontSize: "13px",
                            fontWeight: 500,
                            color: "#111827",
                          }}
                        >
                          Current resume
                        </p>
                        <p
                          style={{
                            fontSize: "11px",
                            color: "#9ca3af",
                          }}
                        >
                          PDF document
                        </p>
                      </div>
                    </div>
                    <a
                      href={user.profile.resume.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        fontSize: "12px",
                        color: "#6b7280",
                        textDecoration: "none",
                      }}
                    >
                      <IconEye size={14} />
                      View
                    </a>
                  </div>
                ) : (
                  <div
                    style={{
                      background: "#fef9c3",
                      border: "1px solid #fde047",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      fontSize: "12px",
                      color: "#854d0e",
                      marginBottom: "10px",
                    }}
                  >
                    No resume uploaded. Upload one to start applying.
                  </div>
                )}

                {/* Upload zone */}
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px dashed #d1d5db",
                    borderRadius: "8px",
                    padding: "20px",
                    cursor: isUploading ? "not-allowed" : "pointer",
                    gap: "6px",
                    opacity: isUploading ? 0.6 : 1,
                  }}
                >
                  {isUploading ? (
                    <IconLoader2
                      size={20}
                      style={{
                        color: "#9ca3af",
                        animation: "spin 1s linear infinite",
                      }}
                    />
                  ) : (
                    <IconUpload size={20} style={{ color: "#9ca3af" }} />
                  )}
                  <span style={{ fontSize: "13px", color: "#6b7280" }}>
                    {isUploading
                      ? "Uploading..."
                      : user?.profile?.resume?.url
                        ? "Replace resume"
                        : "Upload resume"}
                  </span>
                  <span style={{ fontSize: "11px", color: "#9ca3af" }}>
                    PDF, DOC, DOCX · max 5MB
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeChange}
                    disabled={isUploading}
                    style={{ display: "none" }}
                  />
                </label>
              </div>

              {/* Profile completion */}
              <div
                style={{
                  background: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "18px",
                }}
              >
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: "#111827",
                    marginBottom: "12px",
                  }}
                >
                  Profile strength
                </h3>

                {/* Progress bar */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "6px",
                  }}
                >
                  <span style={{ fontSize: "13px", color: "#374151" }}>
                    {completionPercent}% complete
                  </span>
                  <span style={{ fontSize: "12px", color: "#9ca3af" }}>
                    {completedCount} / {completionItems.length}
                  </span>
                </div>
                <div
                  style={{
                    height: "6px",
                    background: "#f3f4f6",
                    borderRadius: "99px",
                    overflow: "hidden",
                    marginBottom: "14px",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${completionPercent}%`,
                      background:
                        completionPercent === 100 ? "#22c55e" : "#111827",
                      borderRadius: "99px",
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>

                {/* Checklist */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {completionItems.map((item) => (
                    <div
                      key={item.label}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13px",
                        color: item.done ? "#374151" : "#9ca3af",
                      }}
                    >
                      <div
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          background: item.done ? "#dcfce7" : "#f3f4f6",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        {item.done ? (
                          <IconCheck size={11} style={{ color: "#16a34a" }} />
                        ) : (
                          <div
                            style={{
                              width: "6px",
                              height: "6px",
                              borderRadius: "50%",
                              background: "#d1d5db",
                            }}
                          />
                        )}
                      </div>
                      {item.label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Profile;
