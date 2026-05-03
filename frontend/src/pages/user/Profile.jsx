import React, { useEffect, useState } from "react";
import { db, auth } from "../../config/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { updateEmail } from "firebase/auth";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { toast } from "react-toastify";
import { FiUser, FiMail, FiPhone, FiEdit3, FiSave, FiLogOut } from "react-icons/fi";
import "../../styles/pages/Profile.css";

function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  const [userData, setUserData] = useState(null);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    const fetchUserData = async () => {
      const userId = user.id || user.uid;
      if (!userId) return;

      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setUserData(docSnap.data());
      }
    };

    fetchUserData();
  }, [user, navigate]);

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      const userId = user.id || user.uid;

      // 🔹 Update Firestore Data
      await updateDoc(doc(db, "users", userId), {
        name: userData.name,
        phone: userData.phone,
        email: userData.email
      });

      // 🔹 Update Email in Firebase Auth (only if logged into Firebase)
      if (auth.currentUser && user.email !== userData.email) {
        await updateEmail(auth.currentUser, userData.email);
      }

      // 🔹 Update Local Storage & Context
      updateUser({
        ...user,
        name: userData.name,
        phone: userData.phone,
        email: userData.email
      });

      toast.success("Profile Updated Successfully 🎉");
      setEditMode(false);

    } catch (error) {
      console.error("Profile update error:", error);
      toast.error("Failed to update profile. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Firebase signOut error:", err);
    }
    logout();
    toast.info("Logged out successfully");
  };

  if (!userData) return <h3 className="loading">Loading...</h3>;

  return (
    <div className="profile-wrapper">
      <div className="profile-card">

        <div className="profile-top">
          <div className="avatar">
            <FiUser />
          </div>
          <h2>{userData.name}</h2>
        </div>

        <div className="profile-content">

          <div className="field">
            <label><FiUser /> Name</label>
            {editMode ? (
              <input
                type="text"
                name="name"
                value={userData.name}
                onChange={handleChange}
              />
            ) : (
              <span>{userData.name}</span>
            )}
          </div>

          <div className="field">
            <label><FiMail /> Email</label>
            {editMode ? (
              <input
                type="email"
                name="email"
                value={userData.email}
                onChange={handleChange}
              />
            ) : (
              <span>{userData.email}</span>
            )}
          </div>

          <div className="field">
            <label><FiPhone /> Phone</label>
            {editMode ? (
              <input
                type="text"
                name="phone"
                value={userData.phone}
                onChange={handleChange}
              />
            ) : (
              <span>{userData.phone}</span>
            )}
          </div>

          <div className="buttons">
            {editMode ? (
              <button className="save-btn" onClick={handleUpdate}>
                <FiSave /> Save Profile
              </button>
            ) : (
              <button className="edit-btn" onClick={() => setEditMode(true)}>
                <FiEdit3 /> Edit Profile
              </button>
            )}
            
            <button className="logout-btn" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Profile;
