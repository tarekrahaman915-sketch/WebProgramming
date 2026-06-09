import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // Auth states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Profile states
  const [name, setName] = useState("");
  const [dept, setDept] = useState("");
  const [skills, setSkills] = useState("");
  const [image, setImage] = useState(null); // Holds image URL string or new File object

  // =========================
  // CHECK USER SESSION
  // =========================

  useEffect(() => {
    // Check initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setUser(user);
        getProfile(user.id);
      }
    });

    // Listen for login/logout changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        getProfile(session.user.id);
      } else {
        setUser(null);
        setName("");
        setDept("");
        setSkills("");
        setImage(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // =========================
  // AUTH OPERATIONS
  // =========================

  async function handleSignup() {
    if (!email || !password) return alert("Please enter both email and password");
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) alert(error.message);
    else alert("Signup Successful! You can log in now.");
    setLoading(false);
  }

  async function handleLogin() {
    if (!email || !password) return alert("Please enter both email and password");
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  // =========================
  // PROFILE OPERATIONS
  // =========================

  async function getProfile(userId) {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("id", userId)
      .single();

    if (data) {
      setName(data.name || "");
      setDept(data.dept || "");
      setSkills(data.skills || "");
      setImage(data.image_url || null);
    }

    if (error && error.code !== "PGRST116") {
      console.log("Error fetching profile:", error.message);
    }
  }

  async function saveProfile() {
    setLoading(true);
    let imageUrl = typeof image === "string" ? image : "";

    // Upload image ONLY if 'image' is a new raw File object from the file input
    if (image && typeof image !== "string") {
      const fileName = `${user.id}-${Date.now()}`;

      const { error: uploadError } = await supabase.storage
        .from("profiles")
        .upload(fileName, image);

      if (uploadError) {
        alert("Image upload failed: " + uploadError.message);
        setLoading(false);
        return;
      }

      const { data } = supabase.storage
        .from("profiles")
        .getPublicUrl(fileName);

      imageUrl = data.publicUrl;
    }

    // Save or update user profile details
    const { error } = await supabase.from("students").upsert({
      id: user.id,
      name,
      dept,
      skills,
      image_url: imageUrl || undefined,
    });

    if (error) {
      alert("Database error: " + error.message);
    } else {
      alert("Profile Saved Successfully!");
      setImage(imageUrl); 
    }
    setLoading(false);
  }

  // =========================
  // RENDER INTERFACE
  // =========================

  if (!user) {
  return (
    <div style={styles.container}>
      <input
        type="email"
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
        style={styles.input}
      />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
        style={styles.input}
      />

      <button onClick={handleSignup} disabled={loading} style={styles.button}>
        Sign Up
      </button>

      <button
        onClick={handleLogin}
        disabled={loading}
        style={{
          ...styles.button,
          backgroundColor: "#0070f3",
          color: "white",
        }}
      >
        {loading ? "Verifying..." : "Login"}
      </button>
    </div>
  );
}
  

  return (
    <div style={styles.container}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h1 style={{ margin: 0, fontSize: "24px" }}>Student Profile</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
      </div>

      {/* Avatar Display Section */}
      <div style={{ textAlign: "center", margin: "15px 0" }}>
        {image ? (
          <img
            src={typeof image === "string" ? image : URL.createObjectURL(image)}
            alt="Profile Avatar"
            style={styles.avatarPreview}
          />
        ) : (
          <div style={styles.avatarFallback}>No Image</div>
        )}
      </div>

      <label style={styles.label}>Full Name</label>
      <input
        type="text"
        placeholder="Enter your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={styles.input}
      />

      <label style={styles.label}>Department</label>
      <input
        type="text"
        placeholder="e.g. Electrical Engineering"
        value={dept}
        onChange={(e) => setDept(e.target.value)}
        style={styles.input}
      />

      <label style={styles.label}>Skills</label>
      <input
        type="text"
        placeholder="e.g. React, MATLAB, Python"
        value={skills}
        onChange={(e) => setSkills(e.target.value)}
        style={styles.input}
      />

      <label style={styles.label}>Upload Profile Picture</label>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImage(e.target.files[0])}
        style={styles.input}
      />

      <button onClick={saveProfile} disabled={loading} style={{ ...styles.button, backgroundColor: "#238636", color: "white", marginTop: "15px" }}>
        {loading ? "Saving Changes..." : "Save Profile"}
      </button>
    </div>
  );
}

// =========================
// INTERFACE STYLES
// =========================

const styles = {
  container: {
    width: "400px",
    margin: "50px auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    padding: "25px",
    border: "1px solid #e1e4e8",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    backgroundColor: "#fff"
  },
  label: {
    fontWeight: "600",
    fontSize: "14px",
    color: "#24292e",
    marginTop: "6px",
  },
  input: {
    padding: "10px",
    fontSize: "15px",
    borderRadius: "5px",
    border: "1px solid #d1d5da",
    outline: "none",
  },
  button: {
    padding: "12px",
    fontSize: "16px",
    cursor: "pointer",
    borderRadius: "5px",
    border: "1px solid #d1d5da",
    fontWeight: "600",
    transition: "background-color 0.2s",
  },
  logoutBtn: {
    padding: "6px 14px",
    cursor: "pointer",
    backgroundColor: "#cb2431",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontWeight: "600",
  },
  avatarPreview: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #0070f3",
    boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
  },
  avatarFallback: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    backgroundColor: "#f6f8fa",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#586069",
    fontSize: "14px",
    border: "2px dashed #d1d5da"
  }
};

export default App;
// --- VIEW 2: THE DASHBOARD CONTAINER (When session exists) ---
function StudentDashboard({ session, handleSignOut }) {
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [skills, setSkills] = useState("");

  // 1. Automatically fetch profile data from Supabase on load
  useEffect(() => {
    getProfile();
  }, [session]);

  async function getProfile() {
    try {
      setLoading(true);
      const { user } = session;

      let { data, error, status } = await supabase
        .from("profiles")
        .select("full_name, department, skills")
        .eq("id", user.id)
        .single();

      if (error && status !== 406) {
        throw error;
      }

      if (data) {
        setFullName(data.full_name || "");
        setDepartment(data.department || "");
        setSkills(data.skills || "");
      }
    } catch (error) {
      console.error("Error loading user data:", error.message);
    } finally {
      setLoading(false);
    }
  }

  // 2. Save or update the profile inside the database
  async function updateProfile(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const { user } = session;

      const updates = {
        id: user.id,
        full_name: fullName,
        department: department,
        skills: skills,
        updated_at: new Date(),
      };

      let { error } = await supabase.from("profiles").upsert(updates);

      if (error) throw error;
      alert("Profile updated successfully!");
    } catch (error) {
      alert("Error updating profile: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Premium Navigation Header */}
      <header className="border-b border-slate-800 bg-slate-900/40 backdrop-blur px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-bold text-lg tracking-tight">Student Profile System</span>
        </div>
        <button
          onClick={handleSignOut}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl text-sm font-medium transition-all text-white"
        >
          Logout
        </button>
      </header>

      {/* Profile Form Container */}
      <main className="flex-1 max-w-xl w-full mx-auto p-6 flex flex-col justify-center">
        <form onSubmit={updateProfile} className="bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-xl space-y-5">
          
          {/* Avatar Preview (Placeholder image for now) */}
          <div className="flex flex-col items-center mb-4">
            <div className="w-32 h-32 rounded-full border-4 border-blue-500 overflow-hidden shadow-lg bg-slate-800">
              <img src="https://via.placeholder.com/150" alt="Profile" className="w-full h-full object-cover" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 focus:outline-none focus:border-blue-500 transition-all text-sm"
              placeholder="Your Name"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase">Department</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 focus:outline-none focus:border-blue-500 transition-all text-sm"
              placeholder="e.g. ETE"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 uppercase">Skills</label>
            <input
              type="text"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-slate-200 focus:outline-none focus:border-blue-500 transition-all text-sm"
              placeholder="e.g. Python, MATLAB"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-medium py-3 rounded-xl transition-all disabled:opacity-50 text-sm"
          >
            {loading ? "Saving Records..." : "Update Profile Details"}
          </button>
        </form>
      </main>
    </div>
  );
}